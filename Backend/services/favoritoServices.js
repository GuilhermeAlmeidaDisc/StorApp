const favoritoModel = require('../models/favoritoModel.js');
const usuarioModel = require('../models/usuarioModel.js');
const colaboradorModel = require('../models/colaboradorModel.js');

const { ErroAplicacao, CODIGOS_ERRO, ERROS_SQL } = require('../Middleware/erros.js');

function validarId(id, campo = 'ID') {
    if (id === undefined || id === null || String(id).trim() === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}

async function adicionarFavorito(clienteId, colaboradorId) {
    clienteId = validarId(clienteId, 'ID do cliente');
    colaboradorId = validarId(colaboradorId, 'ID do colaborador');

    const cliente = await usuarioModel.buscarPorId(clienteId);
    if (!cliente) {
        throw new ErroAplicacao(
            'Cliente não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    if (cliente.tipo !== 'cliente') {
        throw new ErroAplicacao(
            'O ID fornecido não pertence a um cliente.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    const colaborador = await colaboradorModel.buscarPorId(colaboradorId);
    if (!colaborador) {
        throw new ErroAplicacao(
            'Colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const favorito = await favoritoModel.listarFavoritos(clienteId);

    if (favorito.some(fav => fav.colaborador_id === colaboradorId)) {
        throw new ErroAplicacao(
            'O colaborador já está nos favoritos do cliente.',
            CODIGOS_ERRO.CONFLITO
        );
    }

    if (colaborador.usuario_id === clienteId) {
        throw new ErroAplicacao(
            'O cliente não pode adicionar a si mesmo como favorito.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    try {
        const resposta = await favoritoModel.adicionarFavorito(clienteId, colaboradorId);
        return resposta;
    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') {
            throw new ErroAplicacao(
                ERROS_SQL.ER_DUP_ENTRY.mensagem,
                CODIGOS_ERRO.CONFLITO
            );
        }

        throw erro;
    }
}

async function listarFavoritos(clienteId) {
    clienteId = validarId(clienteId, 'ID do cliente');

    const cliente = await usuarioModel.buscarPorId(clienteId);
    if (!cliente) {
        throw new ErroAplicacao(
            'Cliente não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }
    if (cliente.tipo !== 'cliente') {
        throw new ErroAplicacao(
            'O ID fornecido não pertence a um cliente.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    const favoritos = await favoritoModel.listarFavoritos(clienteId);
    return favoritos;
}

async function removerFavorito(clienteId, colaboradorId) {
    clienteId = validarId(clienteId, 'ID do cliente');
    colaboradorId = validarId(colaboradorId, 'ID do colaborador');

    const cliente = await usuarioModel.buscarPorId(clienteId);
    if (!cliente) {
        throw new ErroAplicacao(
            'Cliente não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }
    if (cliente.tipo !== 'cliente') {
        throw new ErroAplicacao(
            'O ID fornecido não pertence a um cliente.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    const colaborador = await colaboradorModel.buscarPorId(colaboradorId);
    if (!colaborador) {
        throw new ErroAplicacao(
            'Colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const resposta = await favoritoModel.removerFavorito(clienteId, colaboradorId);

    if (resposta.affectedRows === 0) {
        throw new ErroAplicacao(
            'O colaborador não está nos favoritos do cliente.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return resposta;
}

module.exports = {
    adicionarFavorito,
    listarFavoritos,
    removerFavorito
};