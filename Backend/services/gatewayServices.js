
const crypto = require('crypto');

const { conexao } = require('../connection/db.js');
const colaboradorContaGatewayModel = require('../Model/colaboradorContaGatewayModel.js');

const CLIENT_ID = process.env.MERCADO_PAGO_CLIENT_ID;
const CLIENT_SECRET = process.env.MERCADO_PAGO_CLIENT_SECRET;
const REDIRECT_URI = process.env.MERCADO_PAGO_REDIRECT_URI;

const URL_AUTORIZACAO = 'https://auth.mercadopago.com.br/authorization';
const URL_TOKEN = 'https://api.mercadopago.com/oauth/token';

function obterChaveCriptografia() {
    const chave = process.env.MERCADO_PAGO_TOKEN_ENCRYPTION_KEY;

    if (!chave || !/^[0-9a-fA-F]{64}$/.test(chave)) {
        throw new Error('Chave de criptografia dos tokens inválida.');
    }

    return Buffer.from(chave, 'hex');
}

function criptografarToken(token) {
    const chave = obterChaveCriptografia();

    const iv = crypto.randomBytes(12);

    const cipher = crypto.createCipheriv(
        'aes-256-gcm',
        chave,
        iv
    );

    const criptografado = Buffer.concat([
        cipher.update(token, 'utf8'),
        cipher.final()
    ]);

    const tag = cipher.getAuthTag();

    return [
        iv.toString('hex'),
        tag.toString('hex'),
        criptografado.toString('hex')
    ].join(':');
}

function descriptografarToken(tokenCriptografado) {
    const chave = obterChaveCriptografia();

    const [ivHex, tagHex, dadosHex] = tokenCriptografado.split(':');

    const decipher = crypto.createDecipheriv(
        'aes-256-gcm',
        chave,
        Buffer.from(ivHex, 'hex')
    );

    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));

    const descriptografado = Buffer.concat([
        decipher.update(Buffer.from(dadosHex, 'hex')),
        decipher.final()
    ]);

    return descriptografado.toString('utf8');
}

function validarConfiguracoes() {
    if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
        throw new Error(
            'Configurações do Mercado Pago não encontradas no .env.'
        );
    }
}

async function iniciarConexao(colaboradorId) {
    if (
        !colaboradorId ||
        !Number.isInteger(Number(colaboradorId)) ||
        Number(colaboradorId) <= 0
    ) {
        throw new Error('ID do colaborador inválido.');
    }

    validarConfiguracoes();

    const contaExistente =
        await colaboradorContaGatewayModel.buscarPorColaboradorId(
            Number(colaboradorId)
        );

    if (contaExistente.length > 0 && contaExistente[0].conectado) {
        throw new Error('Já existe uma conta do Mercado Pago conectada.');
    }

    // Gerar state aleatório
    const state = crypto.randomBytes(32).toString('hex');

    // Gerar hash do state
    const stateHash = crypto
        .createHash('sha256')
        .update(state)
        .digest('hex');

    // Validade de 10 minutos
    const expiraEm = new Date(Date.now() + 10 * 60 * 1000);

    // Salvar hash no banco
    await conexao.execute(
        `INSERT INTO gateway_oauth_states (
            colaborador_id,
            state_hash,
            expira_em
        )
        VALUES (?, ?, ?);`,
        [Number(colaboradorId), stateHash, expiraEm]
    );

    // Montar URL de autorização
    const url = new URL(URL_AUTORIZACAO);

    url.searchParams.set('client_id', CLIENT_ID);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('platform_id', 'mp');
    url.searchParams.set('redirect_uri', REDIRECT_URI);
    url.searchParams.set('state', state);
    url.searchParams.set('scope', 'offline_access');

    return url.toString();
}

async function validarState(state) {
    if (!state || typeof state !== 'string') {
        throw new Error('State não informado ou inválido.');
    }

    const stateHash = crypto
        .createHash('sha256')
        .update(state)
        .digest('hex');

    const conexaoTransacao = await conexao.getConnection();

    try {
        await conexaoTransacao.beginTransaction();

        const [registros] = await conexaoTransacao.execute(
            `SELECT colaborador_id, expira_em
             FROM gateway_oauth_states
             WHERE state_hash = ?
             LIMIT 1
             FOR UPDATE;`,
            [stateHash]
        );

        if (registros.length === 0) {
            throw new Error('State inexistente ou já utilizado.');
        }

        const registro = registros[0];

        // Verificar expiração
        const expirado = new Date(registro.expira_em) <= new Date();

        // Excluir o state utilizado ou expirado
        await conexaoTransacao.execute(
            `DELETE FROM gateway_oauth_states
             WHERE state_hash = ?;`,
            [stateHash]
        );

        if (expirado) {
            await conexaoTransacao.commit();
            return null;
        }

        await conexaoTransacao.commit();

        return registro.colaborador_id;

    } catch (erro) {
        await conexaoTransacao.rollback();
        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

async function concluirConexao(code, state) {
    validarConfiguracoes();

    if (!code || typeof code !== 'string') {
        throw new Error('Código de autorização não informado.');
    }

    // Validar state e descobrir o colaborador
    const colaboradorId = await validarState(state);

    // Preparar dados para o Mercado Pago
    const dados = new URLSearchParams();

    dados.set('client_id', CLIENT_ID);
    dados.set('client_secret', CLIENT_SECRET);
    dados.set('grant_type', 'authorization_code');
    dados.set('code', code);
    dados.set('redirect_uri', REDIRECT_URI);
    dados.set('state', state);

    // Solicitar tokens ao Mercado Pago
    const resposta = await fetch(URL_TOKEN, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: dados.toString()
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            resultado.message || 'Não foi possível autorizar a conta no Mercado Pago.'
        );
    }

    if (
        !resultado.access_token ||
        !resultado.refresh_token ||
        !resultado.user_id ||
        !resultado.expires_in
    ) {
        throw new Error('Resposta incompleta recebida do Mercado Pago.');
    }

    // Criptografar tokens antes de salvar
    const accessToken = criptografarToken(resultado.access_token);
    const refreshToken = criptografarToken(resultado.refresh_token);

    // Calcular expiração
    const tokenExpiraEm = new Date(
        Date.now() + Number(resultado.expires_in) * 1000
    );

    // Salvar ou atualizar a conta do colaborador
    await colaboradorContaGatewayModel.salvarOuAtualizar({
        colaborador_id: colaboradorId,
        provedor: 'mercado_pago',
        id_conta_externa: String(resultado.user_id),
        access_token: accessToken,
        refresh_token: refreshToken,
        token_expira_em: tokenExpiraEm
    });

    return {
        conectado: true,
        provedor: 'mercado_pago',
        id_conta_externa: String(resultado.user_id),
        token_expira_em: tokenExpiraEm
    };
}

async function renovarTokens(colaboradorId) {
    validarConfiguracoes();

    const conta =
        await colaboradorContaGatewayModel.buscarPorColaboradorId(
            Number(colaboradorId)
        );

    if (conta.length === 0 || !conta[0].conectado) {
        throw new Error('Colaborador não possui conta conectada.');
    }

    const refreshToken = descriptografarToken(
        conta[0].refresh_token
    );

    const dados = new URLSearchParams();

    dados.set('client_id', CLIENT_ID);
    dados.set('client_secret', CLIENT_SECRET);
    dados.set('grant_type', 'refresh_token');
    dados.set('refresh_token', refreshToken);

    const resposta = await fetch(URL_TOKEN, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: dados.toString()
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            resultado.message || 'Não foi possível renovar os tokens.'
        );
    }

    if (!resultado.access_token || !resultado.refresh_token) {
        throw new Error('Resposta de renovação incompleta.');
    }

    const novoAccessToken = criptografarToken(
        resultado.access_token
    );

    const novoRefreshToken = criptografarToken(
        resultado.refresh_token
    );

    const tokenExpiraEm = new Date(
        Date.now() + Number(resultado.expires_in) * 1000
    );

    await colaboradorContaGatewayModel.atualizarTokens(
        colaboradorId,
        {
            access_token: novoAccessToken,
            refresh_token: novoRefreshToken,
            token_expira_em: tokenExpiraEm
        }
    );

    return {
        renovado: true,
        token_expira_em: tokenExpiraEm
    };
}


async function obterAccessToken(colaboradorId) {
    if (
        !Number.isInteger(Number(colaboradorId)) ||
        Number(colaboradorId) <= 0
    ) {
        throw new Error('ID do colaborador inválido.');
    }

    let [contas] = await colaboradorContaGatewayModel.buscarPorColaboradorId(
        Number(colaboradorId)
    );

    if (!contas || !contas.id || !contas.conectado) {
        throw new Error('Colaborador não possui conta do Mercado Pago conectada.');
    }

    if (!contas.refresh_token || !contas.access_token) {
        throw new Error('Tokens da conta do Mercado Pago não encontrados.');
    }

    // Renovar se estiver expirado ou próximo do vencimento
    const margemRenovacao = 5 * 60 * 1000;

    const expirado =
        !contas.token_expira_em ||
        new Date(contas.token_expira_em).getTime() <=
            Date.now() + margemRenovacao;

    if (expirado) {
        await renovarTokens(Number(colaboradorId));

        // Buscar os tokens atualizados
        [contas] = await colaboradorContaGatewayModel.buscarPorColaboradorId(
            Number(colaboradorId)
        );

        if (!contas || !contas.access_token) {
            throw new Error('Não foi possível recuperar o novo Access Token.');
        }
    }

    // Utilize aqui a função de descriptografia já criada no arquivo
    const accessToken = descriptografarToken(contas.access_token);

    if (!accessToken) {
        throw new Error('Não foi possível descriptografar o Access Token.');
    }

    return accessToken;
}


module.exports = {
    iniciarConexao,
    validarState,
    concluirConexao,
    renovarTokens,
    obterAccessToken
};
