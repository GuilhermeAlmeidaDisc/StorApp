const avaliacaoServices = require('../services/avaliacaoServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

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
        tratarErro(erro, res);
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
        tratarErro(erro, res);
    }
}

module.exports = {
    cadastrarAvaliacao,
    listarAvaliacoes
};
