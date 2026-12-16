
const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const colaboradorModel = require('../models/colaboradorModel.js');
const enderecoModel = require('../models/enderecoModel.js');
const servicoModel = require('../models/servicoModel.js');
const avaliacaoModel = require('../models/avaliacaoModel.js');

function validarId(id, campo = 'ID') {
    if (
        id === undefined ||
        id === null ||
        typeof id === 'boolean' ||
        typeof id === 'object' ||
        String(id).trim() === ''
    ) {
        throw new ErroAplicacao(`${campo} inválido.`, CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const numero = Number(id);

    if (!Number.isSafeInteger(numero) || numero <= 0) {
        throw new ErroAplicacao(`${campo} inválido.`, CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    return numero;
}

function validarDadosPerfil(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao('Dados do perfil inválidos.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const campos = ['bio', 'cidade', 'uf'];

    for (const campo of campos) {
        if (
            dados[campo] !== undefined &&
            dados[campo] !== null &&
            typeof dados[campo] !== 'string'
        ) {
            throw new ErroAplicacao(
                `O campo ${campo} deve ser um texto.`,
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }
    }

    const perfil = {};

    if (dados.bio !== undefined) {
        perfil.bio = dados.bio?.trim() || null;

        if (perfil.bio?.length > 1000) {
            throw new ErroAplicacao('A biografia deve ter no máximo 1000 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
        }
    }

    if (dados.cidade !== undefined) {
        perfil.cidade = dados.cidade?.trim() || null;

        if (perfil.cidade?.length > 80) {
            throw new ErroAplicacao('A cidade deve ter no máximo 80 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
        }
    }

    if (dados.uf !== undefined) {
        perfil.uf = dados.uf?.trim().toUpperCase() || null;

        if (perfil.uf && !/^[A-Z]{2}$/.test(perfil.uf)) {
            throw new ErroAplicacao('A UF deve conter exatamente duas letras.', CODIGOS_ERRO.ERRO_VALIDACAO);
        }
    }

    return perfil;
}

async function cadastrarPerfil(dados, conexaoTransacao) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao('Dados do perfil inválidos.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const usuarioId = validarId(dados.usuario_id, 'ID do usuário');

    if (!conexaoTransacao) {
        throw new ErroAplicacao('Conexão da transação não fornecida.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const perfil = validarDadosPerfil(dados);

    const id = await colaboradorModel.cadastrar(
        {
            usuario_id: usuarioId,
            bio: perfil.bio ?? null,
            cidade: perfil.cidade ?? null,
            uf: perfil.uf ?? null
        },
        conexaoTransacao
    );

    return {
        id,
        usuario_id: usuarioId,
        bio: perfil.bio ?? null,
        cidade: perfil.cidade ?? null,
        uf: perfil.uf ?? null
    };
}

async function buscarMeuPerfil(usuarioId) {
    const id = validarId(usuarioId, 'ID do usuário');
    const colaborador = await colaboradorModel.buscarPorUsuarioId(id);

    if (!colaborador) {
        throw new ErroAplicacao('Perfil de colaborador não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    return colaborador;
}

async function atualizarMeuPerfil(usuarioId, dados, conexaoTransacao) {
    const id = validarId(usuarioId, 'ID do usuário');
    const perfil = validarDadosPerfil(dados);

    if (!Object.keys(perfil).length) {
        throw new ErroAplicacao('Informe pelo menos um campo para atualizar.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const colaborador = await colaboradorModel.buscarPorUsuarioId(id, conexaoTransacao);

    if (!colaborador) {
        throw new ErroAplicacao('Perfil de colaborador não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    await colaboradorModel.atualizarPerfil(
        id,
        {
            bio: perfil.bio ?? colaborador.bio,
            cidade: perfil.cidade ?? colaborador.cidade,
            uf: perfil.uf ?? colaborador.uf
        },
        conexaoTransacao
    );

    return colaboradorModel.buscarPorUsuarioId(id, conexaoTransacao);
}

async function buscarPerfilPublico(colaboradorId) {
    const id = validarId(colaboradorId, 'ID do colaborador');
    const colaborador = await colaboradorModel.buscarPerfilPublico(id);

    if (!colaborador) {
        throw new ErroAplicacao('Perfil de colaborador não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    const [servicos, avaliacoes] = await Promise.all([
        servicoModel.listarAtivosPorColaborador(id),
        avaliacaoModel.listarAvaliacoes(id)
    ]);

    return {
        ...colaborador,
        servicos,
        avaliacoes: avaliacoes.map(({ nota, comentario, criado_em }) => ({ nota, comentario, criado_em }))
    };
}

async function buscarColaboradoresProximos(latitude, longitude) {
    const raioKm = 10;

    if (
        latitude === undefined || latitude === null ||
        longitude === undefined || longitude === null
    ) {
        throw new ErroAplicacao(
            'Latitude e longitude devem ser informadas juntas.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        typeof latitude !== 'number' ||
        !Number.isFinite(latitude) ||
        latitude < -90 ||
        latitude > 90
    ) {
        throw new ErroAplicacao(
            'Informe uma latitude válida.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        typeof longitude !== 'number' ||
        !Number.isFinite(longitude) ||
        longitude < -180 ||
        longitude > 180
    ) {
        throw new ErroAplicacao(
            'Informe uma longitude válida.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return colaboradorModel.buscarColaboradoresProximos(
        latitude,
        longitude,
        raioKm
    );
}
module.exports = {
    cadastrarPerfil,
    buscarMeuPerfil,
    atualizarMeuPerfil,
    buscarColaboradoresProximos,
    buscarPerfilPublico
};
