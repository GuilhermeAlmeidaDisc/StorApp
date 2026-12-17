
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

async function buscarColaboradoresProximos(req, res) {
    try{
        const latitude = req.body?.latitude ?? req.query.latitude;
        const longitude = req.body?.longitude ?? req.query.longitude;

        const colaboradores = await colaboradorServices.buscarColaboradoresProximos(latitude, longitude);

        return res.status(200).json({
            mensagem: 'Colaboradores próximos encontrados com sucesso.',
            colaboradores
        });
    } catch (erro) {
        return tratarErro(erro, res);
    }
}
async function buscarPerfilPublico(req, res) {
    try {
        const colaborador = await colaboradorServices.buscarPerfilPublico(req.params.id);
        return res.status(200).json({ mensagem: 'Perfil encontrado com sucesso.', colaborador });
    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    buscarMeuPerfil,
    atualizarMeuPerfil,
    buscarColaboradoresProximos,
    buscarPerfilPublico
};
