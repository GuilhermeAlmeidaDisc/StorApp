
const recuperacaoSenhaServices = require('../services/recuperacaoSenhaServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

// Solicitar código de recuperação
async function solicitarRecuperacao(req, res) {
    try {
        const { email } = req.body || {};

        const resultado = await recuperacaoSenhaServices.solicitarRecuperacao(
            email
        );

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Redefinir senha
async function redefinirSenha(req, res) {
    try {
        const {
            email,
            codigo,
            novaSenha,
            confirmarSenha
        } = req.body || {};

        const resultado = await recuperacaoSenhaServices.redefinirSenha(
            email,
            codigo,
            novaSenha,
            confirmarSenha
        );

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    solicitarRecuperacao,
    redefinirSenha
};
