
const colaboradorModel = require('../Model/colaboradorModel.js');

async function cadastrarPerfil(dados, conexaoTransacao) {
    const {
        usuario_id,
        bio,
        cidade,
        uf
    } = dados;

    if (!Number.isInteger(usuario_id) || usuario_id <= 0) {
        throw new Error('ID do usuário inválido.');
    }

    if (!conexaoTransacao) {
        throw new Error('Conexão da transação não fornecida.');
    }

    if (bio !== undefined && bio !== null && typeof bio !== 'string') {
        throw new Error('A biografia deve ser um texto.');
    }

    if (cidade !== undefined && cidade !== null && typeof cidade !== 'string') {
        throw new Error('A cidade deve ser um texto.');
    }

    if (uf !== undefined && uf !== null && typeof uf !== 'string') {
        throw new Error('A UF deve ser um texto.');
    }

    const bioTratada = bio?.trim() || null;
    const cidadeTratada = cidade?.trim() || null;
    const ufTratada = uf?.trim().toUpperCase() || null;

    if (cidadeTratada && cidadeTratada.length > 80) {
        throw new Error('A cidade deve ter no máximo 80 caracteres.');
    }

    if (ufTratada && ufTratada.length !== 2) {
        throw new Error('A UF deve possuir exatamente 2 caracteres.');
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
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new Error('ID do usuário inválido.');
    }

    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuarioId);

    if (!colaborador) {
        throw new Error('Perfil de colaborador não encontrado.');
    }

    return colaborador;
}


async function atualizarMeuPerfil(usuarioId, dados) {
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new Error('ID do usuário inválido.');
    }

    const { bio, cidade, uf } = dados;

    if (
        bio !== undefined &&
        bio !== null &&
        typeof bio !== 'string'
    ) {
        throw new Error('A biografia deve ser um texto.');
    }

    if (
        cidade !== undefined &&
        cidade !== null &&
        typeof cidade !== 'string'
    ) {
        throw new Error('A cidade deve ser um texto.');
    }

    if (
        uf !== undefined &&
        uf !== null &&
        typeof uf !== 'string'
    ) {
        throw new Error('A UF deve ser um texto.');
    }

    const bioTratada = bio?.trim() || null;
    const cidadeTratada = cidade?.trim() || null;
    const ufTratada = uf?.trim().toUpperCase() || null;

    if (cidadeTratada && cidadeTratada.length > 80) {
        throw new Error('A cidade deve ter no máximo 80 caracteres.');
    }

    if (ufTratada && ufTratada.length !== 2) {
        throw new Error('A UF deve possuir exatamente 2 caracteres.');
    }

    const colaboradorExistente = await colaboradorModel.buscarPorUsuarioId(
        usuarioId
    );

    if (!colaboradorExistente) {
        throw new Error('Perfil de colaborador não encontrado.');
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
