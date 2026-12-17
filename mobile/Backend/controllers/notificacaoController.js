
const notificacaoServices = require('../services/notificacaoServices.js');

// ======================================================
// VALIDAR USUÁRIO AUTENTICADO
// ======================================================

function obterUsuarioId(req) {
    if (!req.usuario || !req.usuario.id) {
        const {
            ErroAplicacao,
            CODIGOS_ERRO
        } = require('../Middleware/erros.js');

        throw new ErroAplicacao(
            'Usuário não autenticado.',
            CODIGOS_ERRO.NAO_AUTENTICADO
        );
    }

    return req.usuario.id;
}

// ======================================================
// LISTAR NOTIFICAÇÕES
// ======================================================

async function listar(req, res, next) {
    try {
        const notificacoes = await notificacaoServices.listar(
            obterUsuarioId(req),
            {
                limite: req.query.limite,
                deslocamento: req.query.deslocamento
            }
        );

        return res.status(200).json({
            sucesso: true,
            dados: notificacoes
        });

    } catch (erro) {
        return next(erro);
    }
}

// ======================================================
// CONTAR NOTIFICAÇÕES NÃO LIDAS
// ======================================================

async function contarNaoLidas(req, res, next) {
    try {
        const total = await notificacaoServices.contarNaoLidas(
            obterUsuarioId(req)
        );

        return res.status(200).json({
            sucesso: true,
            total
        });

    } catch (erro) {
        return next(erro);
    }
}

// ======================================================
// MARCAR UMA NOTIFICAÇÃO COMO LIDA
// ======================================================

async function marcarComoLida(req, res, next) {
    try {
        const notificacao = await notificacaoServices.marcarComoLida(
            req.params.id,
            obterUsuarioId(req)
        );

        return res.status(200).json({
            sucesso: true,
            mensagem: 'Notificação marcada como lida.',
            dados: notificacao
        });

    } catch (erro) {
        return next(erro);
    }
}

// ======================================================
// MARCAR TODAS COMO LIDAS
// ======================================================

async function marcarTodasComoLidas(req, res, next) {
    try {
        const resultado = await notificacaoServices.marcarTodasComoLidas(
            obterUsuarioId(req)
        );

        return res.status(200).json({
            sucesso: true,
            mensagem: 'Notificações marcadas como lidas.',
            quantidade: resultado.quantidade
        });

    } catch (erro) {
        return next(erro);
    }
}

// ======================================================
// EXCLUIR NOTIFICAÇÃO
// ======================================================

async function excluir(req, res, next) {
    try {
        const resultado = await notificacaoServices.excluir(
            req.params.id,
            obterUsuarioId(req)
        );

        return res.status(200).json({
            sucesso: true,
            mensagem: resultado.mensagem
        });

    } catch (erro) {
        return next(erro);
    }
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    listar,
    contarNaoLidas,
    marcarComoLida,
    marcarTodasComoLidas,
    excluir
};
