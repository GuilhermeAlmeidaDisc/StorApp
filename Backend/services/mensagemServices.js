
const { conexao } = require('../connection/db.js');
const mensagemModel = require('../models/mensagemModel.js');

const notificacaoServices = require('./notificacaoServices.js');

const {
    ErroAplicacao,
    CODIGOS_ERRO
} = require('../Middleware/erros.js');

const STATUS_SEM_CHAT = ['cancelado', 'recusado'];

function validarId(id, campo = 'ID') {
    const numero = Number(id);

    if (
        id === undefined ||
        id === null ||
        String(id).trim() === '' ||
        !Number.isSafeInteger(numero) ||
        numero <= 0
    ) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return numero;
}

function validarPaginacao(limite, deslocamento) {
    const nLimite = Number(limite ?? 30);
    const nDeslocamento = Number(deslocamento ?? 0);

    if (
        !Number.isSafeInteger(nLimite) ||
        nLimite < 1 ||
        nLimite > 100
    ) {
        throw new ErroAplicacao(
            'O limite deve ser um inteiro entre 1 e 100.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        !Number.isSafeInteger(nDeslocamento) ||
        nDeslocamento < 0
    ) {
        throw new ErroAplicacao(
            'O deslocamento deve ser um inteiro igual ou maior que zero.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return {
        limite: nLimite,
        deslocamento: nDeslocamento
    };
}

function validarParticipante(participantes, usuarioId) {
    if (!participantes) {
        throw new ErroAplicacao(
            'Conversa não encontrada.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    if (
        Number(participantes.cliente_id) !== usuarioId &&
        Number(participantes.colaborador_usuario_id) !== usuarioId
    ) {
        throw new ErroAplicacao(
            'Você não tem permissão para acessar esta conversa.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }
}

function validarPedidoAtivo(pedido) {
    if (!pedido) {
        throw new ErroAplicacao(
            'Pedido não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    if (STATUS_SEM_CHAT.includes(pedido.status)) {
        throw new ErroAplicacao(
            'Não é possível utilizar o chat de um pedido cancelado ou recusado.',
            CODIGOS_ERRO.CONFLITO
        );
    }
}

async function criarOuBuscarConversa(pedidoId, usuarioId) {
    pedidoId = validarId(pedidoId, 'Pedido');
    usuarioId = validarId(usuarioId, 'Usuário');

    const pedido = await mensagemModel.buscarPedidoComParticipantes(pedidoId);

    validarPedidoAtivo(pedido);

    if (
        Number(pedido.cliente_id) !== usuarioId &&
        Number(pedido.colaborador_usuario_id) !== usuarioId
    ) {
        throw new ErroAplicacao(
            'Você não participa deste pedido.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    const existente = await mensagemModel.buscarConversaPorPedidoId(pedidoId);

    if (existente) {
        return {
            conversa: existente,
            criada: false
        };
    }

    try {
        const id = await mensagemModel.criarConversa(pedidoId);
        const conversa = await mensagemModel.buscarConversaPorId(id);

        if (!conversa) {
            throw new ErroAplicacao(
                'Não foi possível recuperar a conversa criada.',
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        return {
            conversa,
            criada: true
        };

    } catch (erro) {
        // Recupera a conversa caso outra requisição a tenha criado simultaneamente.
        const recuperada = await mensagemModel.buscarConversaPorPedidoId(pedidoId);

        if (recuperada) {
            return {
                conversa: recuperada,
                criada: false
            };
        }

        throw erro;
    }
}

async function enviarMensagem(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados da mensagem inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const {
        conversa_id,
        remetente_id,
        conteudo
    } = dados;

    const conversaId = validarId(conversa_id, 'ID da conversa');
    const usuarioId = validarId(remetente_id, 'ID do remetente');

    if (typeof conteudo !== 'string' || !conteudo.trim()) {
        throw new ErroAplicacao(
            'O conteúdo da mensagem é obrigatório.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const texto = conteudo.trim();

    if (texto.length > 5000) {
        throw new ErroAplicacao(
            'A mensagem não pode ultrapassar 5000 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // Busca os participantes e valida o acesso à conversa.
    const participantes = await mensagemModel.buscarParticipantesConversa(
        conversaId
    );

    validarParticipante(participantes, usuarioId);

    // Busca o pedido associado à conversa para validar seu status.
    const pedido = await mensagemModel.buscarPedidoComParticipantes(
        participantes.pedido_id
    );

    validarPedidoAtivo(pedido);

    let conexaoTransacao;
    let transacaoIniciada = false;
    let transacaoConfirmada = false;

    try {
        conexaoTransacao = await conexao.getConnection();

        await conexaoTransacao.beginTransaction();
        transacaoIniciada = true;

        // Salva a mensagem.
        const mensagemId = await mensagemModel.criarMensagem(
            {
                conversa_id: conversaId,
                remetente_id: usuarioId,
                conteudo: texto
            },
            conexaoTransacao
        );

        // Identifica o destinatário.
        const destinatarioId =
            Number(participantes.cliente_id) === usuarioId
                ? Number(participantes.colaborador_usuario_id)
                : Number(participantes.cliente_id);

        // Cria a notificação dentro da mesma transação.
        const notificacao = await notificacaoServices.cadastrar(
            {
                usuario_id: destinatarioId,
                tipo: 'nova_mensagem',
                titulo: 'Nova mensagem',
                mensagem: texto.slice(0, 500),
                referencia_tipo: 'conversa',
                referencia_id: conversaId
            },
            conexaoTransacao
        );

        // Recupera a mensagem antes de confirmar a transação.
        const mensagem = await mensagemModel.buscarMensagemPorId(
            mensagemId,
            conexaoTransacao
        );

        if (!mensagem) {
            throw new ErroAplicacao(
                'Não foi possível recuperar a mensagem cadastrada.',
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        await conexaoTransacao.commit();
        transacaoConfirmada = true;

        return {
            mensagem,
            notificacao
        };

    } catch (erro) {
        if (conexaoTransacao && transacaoIniciada && !transacaoConfirmada) {
            try {
                await conexaoTransacao.rollback();
            } catch (erroRollback) {
                console.error(
                    'Erro ao reverter transação de mensagem:',
                    erroRollback
                );
            }
        }

        throw erro;

    } finally {
        if (conexaoTransacao) {
            conexaoTransacao.release();
        }
    }
}

async function listarMensagens(conversaId, usuarioId, paginacao = {}) {
    conversaId = validarId(conversaId, 'Conversa');
    usuarioId = validarId(usuarioId, 'Usuário');

    const { limite, deslocamento } = validarPaginacao(
        paginacao.limite,
        paginacao.deslocamento
    );

    const participantes = await mensagemModel.buscarParticipantesConversa(
        conversaId
    );

    validarParticipante(participantes, usuarioId);

    return mensagemModel.listarMensagens(
        conversaId,
        limite,
        deslocamento
    );
}

async function marcarMensagensComoLidas(conversaId, usuarioId) {
    conversaId = validarId(conversaId, 'Conversa');
    usuarioId = validarId(usuarioId, 'Usuário');

    const participantes = await mensagemModel.buscarParticipantesConversa(
        conversaId
    );

    validarParticipante(participantes, usuarioId);

    return mensagemModel.marcarComoLidas(
        conversaId,
        usuarioId
    );
}

async function listarConversas(usuarioId, paginacao = {}) {
    usuarioId = validarId(usuarioId, 'Usuário');

    const { limite, deslocamento } = validarPaginacao(
        paginacao.limite,
        paginacao.deslocamento
    );

    return mensagemModel.listarConversasPorUsuario(
        usuarioId,
        limite,
        deslocamento
    );
}

module.exports = {
    criarOuBuscarConversa,
    enviarMensagem,
    listarMensagens,
    marcarMensagensComoLidas,
    listarConversas
};
