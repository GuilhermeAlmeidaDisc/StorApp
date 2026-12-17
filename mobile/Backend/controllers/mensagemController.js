
const mensagemServices = require('../services/mensagemServices.js');

async function criarOuBuscarConversa(req, res, next) {
    try {
        const resultado = await mensagemServices.criarOuBuscarConversa(
            req.params.pedidoId,
            req.usuario.id
        );

        return res.status(resultado.criada ? 201 : 200).json({
            sucesso: true,
            mensagem: resultado.criada
                ? 'Conversa criada com sucesso.'
                : 'Conversa recuperada com sucesso.',
            dados: resultado.conversa
        });
    } catch (erro) {
        return next(erro);
    }
}

async function enviarMensagem(req, res, next) {
    try {
        const resultado = await mensagemServices.enviarMensagem({
            conversa_id: req.body.conversa_id,
            remetente_id: req.usuario.id,
            conteudo: req.body.conteudo
        });

        return res.status(201).json({
            sucesso: true,
            mensagem: 'Mensagem enviada com sucesso.',
            dados: resultado.mensagem
        });
    } catch (erro) {
        return next(erro);
    }
}

async function listarMensagens(req, res, next) {
    try {
        const mensagens = await mensagemServices.listarMensagens(
            req.params.conversaId,
            req.usuario.id,
            {
                limite: req.query.limite,
                deslocamento: req.query.deslocamento
            }
        );

        return res.status(200).json({
            sucesso: true,
            dados: mensagens
        });
    } catch (erro) {
        return next(erro);
    }
}

async function marcarMensagensComoLidas(req, res, next) {
    try {
        const quantidade = await mensagemServices.marcarMensagensComoLidas(
            req.params.conversaId,
            req.usuario.id
        );

        return res.status(200).json({
            sucesso: true,
            mensagem: 'Mensagens marcadas como lidas.',
            mensagens_atualizadas: quantidade
        });
    } catch (erro) {
        return next(erro);
    }
}

async function listarConversas(req, res, next) {
    try {
        const conversas = await mensagemServices.listarConversas(
            req.usuario.id,
            {
                limite: req.query.limite,
                deslocamento: req.query.deslocamento
            }
        );

        return res.status(200).json({
            sucesso: true,
            dados: conversas
        });
    } catch (erro) {
        return next(erro);
    }
}

module.exports = {
    criarOuBuscarConversa,
    enviarMensagem,
    listarMensagens,
    marcarMensagensComoLidas,
    listarConversas
};
