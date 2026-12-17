const contatoServices = require('../services/contatoServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

async function registrarMensagem(req, res) {
    try {
        const resultado = await contatoServices.registrarMensagem(
            req.body
        );

        return res.status(201).json(resultado);

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    registrarMensagem
};
