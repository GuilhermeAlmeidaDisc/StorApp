
const disponibilidadeServices = require('../services/disponibilidadeServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

// Listar disponibilidades por colaborador
async function listarPorColaborador(req, res) {
    try {
        const colaborador_id = req.params.id;

        const disponibilidades = await disponibilidadeServices.listarPorColaborador(
            colaborador_id
        );

        return res.status(200).json({
            mensagem: 'Disponibilidades encontradas com sucesso.',
            disponibilidades
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Atualizar disponibilidade
async function listarMinhasDisponibilidades(req, res) {
    try {
        const disponibilidades = await disponibilidadeServices.listarMinhasDisponibilidades(req.usuario.id);
        return res.status(200).json({ mensagem: 'Disponibilidade encontrada com sucesso.', disponibilidades });
    } catch (erro) {
        return tratarErro(erro, res);
    }
}

async function atualizarDisponibilidade(req, res) {
    try {
        const usuario_id = req.usuario.id;
        const dias = req.body.dias;

        const resultado = await disponibilidadeServices.atualizarDisponibilidade(
            usuario_id,
            dias
        );

        return res.status(200).json({
            mensagem: 'Disponibilidade atualizada com sucesso.',
            resultado
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Buscar disponibilidade por colaborador e dia
async function buscarPorColaboradorEDia(req, res) {
    try {
        const colaborador_id = req.params.id;
        const dia_semana = req.params.dia;

        const disponibilidade = await disponibilidadeServices.buscarPorColaboradorEDia(
            colaborador_id,
            dia_semana
        );

        return res.status(200).json({
            mensagem: 'Disponibilidade encontrada com sucesso.',
            disponibilidade
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    listarPorColaborador,
    listarMinhasDisponibilidades,
    atualizarDisponibilidade,
    buscarPorColaboradorEDia
};
