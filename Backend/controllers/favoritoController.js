const favoritoServices = require('../services/favoritoServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

async function adicionarFavorito(req, res) {
    try {
        const clienteId = req.usuario.id;
        const { colaboradorId } = req.params;

        const resultado = await favoritoServices.adicionarFavorito(clienteId, colaboradorId);

        return res.status(201).json({
            mensagem: 'Favorito adicionado com sucesso.',
            resultado
        });

    } catch (erro) {
        tratarErro(erro, res);
    }
}

async function listarFavoritos(req, res) {
    try {
        const clienteId = req.usuario.id;

        const resultado = await favoritoServices.listarFavoritos(clienteId);

        return res.status(200).json({
            mensagem: 'Favoritos encontrados com sucesso.',
            quantidade: resultado.length,
            resultado
        });

    } catch (erro) {
        tratarErro(erro, res);
    }
}

async function removerFavorito(req, res) {
    try {
        const clienteId = req.usuario.id;
        const { colaboradorId } = req.params;

        const resultado = await favoritoServices.removerFavorito(clienteId, colaboradorId);

        return res.status(200).json({
            mensagem: 'Favorito removido com sucesso.',
            resultado
        });

    } catch (erro) {
        tratarErro(erro, res);
    }
}

module.exports = {
    adicionarFavorito,
    listarFavoritos,
    removerFavorito
};