
const avaliacaoServices = require('../services/avaliacaoServices.js');

async function cadastrarAvaliacao(req, res) {
    try {
        const { pedido_id, nota, comentario } = req.body;
        const cliente_id = req.usuario.id;

        const avaliacao = await avaliacaoServices.cadastrarAvaliacao(
            {
                pedido_id: Number(pedido_id),
                nota,
                comentario
            },
            cliente_id
        );

        return res.status(201).json({
            mensagem: 'Avaliação cadastrada com sucesso.',
            avaliacao
        });

    } catch (erro) {
        if (erro.message.includes('inválido')) {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        if (erro.message.includes('não encontrado')) {
            return res.status(404).json({
                mensagem: erro.message
            });
        }

        if (
            erro.message.includes('autorizado') ||
            erro.message.includes('concluídos')
        ) {
            return res.status(403).json({
                mensagem: erro.message
            });
        }

        if (erro.message.includes('já foi avaliado')) {
            return res.status(409).json({
                mensagem: erro.message
            });
        }

        console.error('Erro ao cadastrar avaliação:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar avaliação.'
        });
    }
}

async function listarAvaliacoes(req, res) {
    try {
        const colaborador_id = Number(req.params.id);

        const avaliacoes = await avaliacaoServices.listarAvaliacoes(
            colaborador_id
        );

        return res.status(200).json({
            mensagem: 'Avaliações encontradas com sucesso.',
            quantidade: avaliacoes.length,
            avaliacoes
        });

    } catch (erro) {
        if (erro.message.includes('inválido')) {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        if (erro.message.includes('não encontrado')) {
            return res.status(404).json({
                mensagem: erro.message
            });
        }

        console.error('Erro ao listar avaliações:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao listar avaliações.'
        });
    }
}

module.exports = {
    cadastrarAvaliacao,
    listarAvaliacoes
};
