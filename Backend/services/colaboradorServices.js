const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const colaboradorModel = require('../models/colaboradorModel.js');

function validarId(id, campo = 'ID') {
    if (id === undefined || id === null || String(id).trim() === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}
async function cadastrarPerfil(dados, conexaoTransacao) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados do perfil inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const {
        usuario_id,
        bio,
        cidade,
        uf
    } = dados;

    validarId(usuario_id, 'ID do usuário');

    if (!conexaoTransacao) {
        throw new ErroAplicacao('Conexão da transação não fornecida.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (bio !== undefined && bio !== null && typeof bio !== 'string') {
        throw new ErroAplicacao('A biografia deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (cidade !== undefined && cidade !== null && typeof cidade !== 'string') {
        throw new ErroAplicacao('A cidade deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (uf !== undefined && uf !== null && typeof uf !== 'string') {
        throw new ErroAplicacao('A UF deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }
    if (ufTratada && !/^[A-Z]{2}$/.test(ufTratada)) {
        throw new ErroAplicacao(
            'A UF deve conter exatamente duas letras.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const bioTratada = bio?.trim() || null;
    const cidadeTratada = cidade?.trim() || null;
    const ufTratada = uf?.trim().toUpperCase() || null;

    if (cidadeTratada && cidadeTratada.length > 80) {
        throw new ErroAplicacao('A cidade deve ter no máximo 80 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (ufTratada && ufTratada.length !== 2) {
        throw new ErroAplicacao('A UF deve possuir exatamente 2 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const idColaborador = await colaboradorModel.cadastrar(
        {
            usuario_id,
            bio: bioTratada,
            cidade: cidadeTratada,
            uf: ufTratada
        },
        conexaoTransacao
    );

    return {
        id: idColaborador,
        usuario_id,
        bio: bioTratada,
        cidade: cidadeTratada,
        uf: ufTratada
    };
}


async function buscarMeuPerfil(usuarioId) {
    validarId(usuarioId, 'ID do usuário');

    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuarioId);

    if (!colaborador) {
        throw new ErroAplicacao('Perfil de colaborador não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    return colaborador;
}


async function atualizarMeuPerfil(usuarioId, dados) {
    validarId(usuarioId, 'ID do usuário');

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados do perfil inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const { bio, cidade, uf } = dados;

    if (
        bio !== undefined &&
        bio !== null &&
        typeof bio !== 'string'
    ) {
        throw new ErroAplicacao('A biografia deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (
        cidade !== undefined &&
        cidade !== null &&
        typeof cidade !== 'string'
    ) {
        throw new ErroAplicacao('A cidade deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (
        uf !== undefined &&
        uf !== null &&
        typeof uf !== 'string'
    ) {
        throw new ErroAplicacao('A UF deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const bioTratada = bio?.trim() || null;
    const cidadeTratada = cidade?.trim() || null;
    const ufTratada = uf?.trim().toUpperCase() || null;

    if (cidadeTratada && cidadeTratada.length > 80) {
        throw new ErroAplicacao('A cidade deve ter no máximo 80 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (ufTratada && ufTratada.length !== 2) {
        throw new ErroAplicacao('A UF deve possuir exatamente 2 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }
    if (ufTratada && !/^[A-Z]{2}$/.test(ufTratada)) {
        throw new ErroAplicacao(
            'A UF deve conter exatamente duas letras.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const colaboradorExistente = await colaboradorModel.buscarPorUsuarioId(
        usuarioId
    );

    if (!colaboradorExistente) {
        throw new ErroAplicacao('Perfil de colaborador não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    await colaboradorModel.atualizarPerfil(
        usuarioId,
        {
            bio: bioTratada,
            cidade: cidadeTratada,
            uf: ufTratada
        }
    );

    return await colaboradorModel.buscarPorUsuarioId(usuarioId);
}



module.exports = {
    cadastrarPerfil,
    buscarMeuPerfil,
    atualizarMeuPerfil
};
