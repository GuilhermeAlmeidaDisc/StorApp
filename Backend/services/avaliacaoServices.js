
const { conexao } = require('../connection/db.js');

const avaliacaoModel = require('../Model/avaliacaoModel.js');
const pedidoModel = require('../Model/pedidoModel.js');
const colaboradorModel = require('../Model/colaboradorModel.js');

function validarId(id, campo = 'ID') {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error(`${campo} inválido.`);
    }
}

async function cadastrarAvaliacao(dados, cliente_id) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new Error('Dados da avaliação inválidos.');
    }

    validarId(dados.pedido_id, 'ID do pedido');
    validarId(cliente_id, 'ID do cliente');

    if (
        typeof dados.nota !== 'number' ||
        !Number.isInteger(dados.nota) ||
        dados.nota < 1 ||
        dados.nota > 5
    ) {
        throw new Error('A nota da avaliação deve ser um número inteiro entre 1 e 5.');
    }

    if (
        dados.comentario !== undefined &&
        dados.comentario !== null &&
        typeof dados.comentario !== 'string'
    ) {
        throw new Error('O comentário da avaliação deve ser um texto.');
    }

    const comentario = dados.comentario
        ? dados.comentario.trim()
        : null;

    if (comentario && comentario.length > 400) {
        throw new Error('O comentário da avaliação deve ter no máximo 400 caracteres.');
    }

    const pedido = await pedidoModel.buscarPorId(dados.pedido_id);

    if (!pedido) {
        throw new Error('Pedido não encontrado.');
    }

    if (Number(pedido.cliente_id) !== Number(cliente_id)) {
        throw new Error('O cliente não está autorizado a avaliar este pedido.');
    }

    if (pedido.status !== 'concluido') {
        throw new Error('A avaliação só pode ser feita para pedidos concluídos.');
    }

    const colaborador_id = pedido.colaborador_id;

    const conexaoTransacao = await conexao.getConnection();

    let transacaoIniciada = false;

    try {
        await conexaoTransacao.beginTransaction();
        transacaoIniciada = true;

        const avaliacaoExistente =
            await avaliacaoModel.buscarAvaliacaoPorPedido(
                dados.pedido_id,
                conexaoTransacao
            );

        if (avaliacaoExistente) {
            throw new Error('Este pedido já foi avaliado.');
        }

        const avaliacao = await avaliacaoModel.cadastrarAvaliacao(
            {
                pedido_id: dados.pedido_id,
                cliente_id: cliente_id,
                colaborador_id: colaborador_id,
                nota: dados.nota,
                comentario: comentario || null
            },
            conexaoTransacao
        );

        const media = await avaliacaoModel.calcularMediaAvaliacoes(
            colaborador_id,
            conexaoTransacao
        );

        await colaboradorModel.atualizarMediaAvaliacao(
            colaborador_id,
            media,
            conexaoTransacao
        );

        await conexaoTransacao.commit();
        transacaoIniciada = false;

        return {
            avaliacao_id: avaliacao,
            media_avaliacoes: media
        };

    } catch (erro) {
        if (transacaoIniciada) {
            await conexaoTransacao.rollback();
        }

        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

async function listarAvaliacoes(colaborador_id) {
    validarId(colaborador_id, 'ID do colaborador');

    const colaborador = await colaboradorModel.buscarPorId(colaborador_id);

    if (!colaborador) {
        throw new Error('Colaborador não encontrado.');
    }

    return avaliacaoModel.listarAvaliacoes(colaborador_id);
}

async function buscarAvaliacaoPorId(id) {
    validarId(id, 'ID da avaliação');

    return avaliacaoModel.buscarAvaliacaoPorId(id);
}

async function buscarAvaliacaoPorPedido(pedido_id) {
    validarId(pedido_id, 'ID do pedido');

    return avaliacaoModel.buscarAvaliacaoPorPedido(pedido_id);
}

module.exports = {
    cadastrarAvaliacao,
    listarAvaliacoes,
    buscarAvaliacaoPorId,
    buscarAvaliacaoPorPedido
};
