const { conexao } = require('../connection/db.js');

const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const avaliacaoModel = require('../models/avaliacaoModel.js');
const pedidoModel = require('../models/pedidoModel.js');
const colaboradorModel = require('../models/colaboradorModel.js');

function validarId(id, campo = 'ID') {
    if (id === undefined || id === null || String(id).trim() === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}

async function cadastrarAvaliacao(dados, cliente_id) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados da avaliação inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    validarId(dados.pedido_id, 'ID do pedido');
    validarId(cliente_id, 'ID do cliente');

    if (
        typeof dados.nota !== 'number' ||
        !Number.isInteger(dados.nota) ||
        dados.nota < 1 ||
        dados.nota > 5
    ) {
        throw new ErroAplicacao(
            'A nota da avaliação deve ser um número inteiro entre 1 e 5.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        dados.comentario !== undefined &&
        dados.comentario !== null &&
        typeof dados.comentario !== 'string'
    ) {
        throw new ErroAplicacao(
            'O comentário da avaliação deve ser um texto.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const comentario = dados.comentario
        ? dados.comentario.trim()
        : null;

    if (comentario && comentario.length > 400) {
        throw new ErroAplicacao(
            'O comentário da avaliação deve ter no máximo 400 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const pedido = await pedidoModel.buscarPorId(dados.pedido_id);

    if (!pedido) {
        throw new ErroAplicacao(
            'Pedido não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    if (Number(pedido.cliente_id) !== Number(cliente_id)) {
        throw new ErroAplicacao(
            'O cliente não está autorizado a avaliar este pedido.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    if (pedido.status !== 'concluido') {
        throw new ErroAplicacao(
            'A avaliação só pode ser feita para pedidos concluídos.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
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
            throw new ErroAplicacao(
                'Este pedido já possui uma avaliação.',
                CODIGOS_ERRO.CONFLITO
            );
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
        throw new ErroAplicacao(
            'Colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return avaliacaoModel.listarAvaliacoes(colaborador_id);
}

async function buscarAvaliacaoPorId(id) {
    validarId(id, 'ID da avaliação');

    const avaliacao = await avaliacaoModel.buscarAvaliacaoPorId(id);

    if (!avaliacao) {
        throw new ErroAplicacao(
            'Avaliação não encontrada.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return avaliacao;
}

async function buscarAvaliacaoPorPedido(pedido_id) {
    validarId(pedido_id, 'ID do pedido');

    const avaliacao = await avaliacaoModel.buscarAvaliacaoPorPedido(pedido_id);

    if (!avaliacao) {
        throw new ErroAplicacao(
            'Avaliação não encontrada para o pedido especificado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return avaliacao;
}

module.exports = {
    cadastrarAvaliacao,
    listarAvaliacoes,
    buscarAvaliacaoPorId,
    buscarAvaliacaoPorPedido
};
