
const colaboradorServices = require('../services/colaboradorServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

// Buscar meu perfil profissional
async function buscarMeuPerfil(req, res) {
    try {
        const usuarioId = req.usuario.id;

        const colaborador = await colaboradorServices.buscarMeuPerfil(
            usuarioId
        );

        return res.status(200).json({
            mensagem: 'Perfil profissional encontrado com sucesso.',
            colaborador
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Atualizar meu perfil profissional
async function atualizarMeuPerfil(req, res) {
    try {
        const usuarioId = req.usuario.id;

        const colaborador = await colaboradorServices.atualizarMeuPerfil(
            usuarioId,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Perfil profissional atualizado com sucesso.',
            colaborador
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    buscarMeuPerfil,
    atualizarMeuPerfil
};
