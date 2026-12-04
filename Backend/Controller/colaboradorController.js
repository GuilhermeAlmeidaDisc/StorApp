
const colaboradorServices = require('../services/colaboradorServices.js');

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
        if (erro.message === 'ID do usuário inválido.') {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        if (erro.message === 'Perfil de colaborador não encontrado.') {
            return res.status(404).json({
                mensagem: erro.message
            });
        }

        console.error('ERRO AO BUSCAR PERFIL PROFISSIONAL:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao buscar perfil profissional.'
        });
    }
}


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
        const errosValidacao = [
            'ID do usuário inválido.',
            'A biografia deve ser um texto.',
            'A cidade deve ser um texto.',
            'A UF deve ser um texto.',
            'A cidade deve ter no máximo 80 caracteres.',
            'A UF deve possuir exatamente 2 caracteres.'
        ];

        if (errosValidacao.includes(erro.message)) {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        if (erro.message === 'Perfil de colaborador não encontrado.') {
            return res.status(404).json({
                mensagem: erro.message
            });
        }

        console.error('ERRO AO ATUALIZAR PERFIL PROFISSIONAL:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao atualizar perfil profissional.'
        });
    }
}

module.exports = {
    buscarMeuPerfil,
    atualizarMeuPerfil
};
