
const { conexao } = require('../connection/db.js');

async function cadastrarAvaliacao(dados, conexaoTransacao = null) {
    const db = conexaoTransacao || conexao;

    const {
        pedido_id,
        cliente_id,
        colaborador_id,
        nota,
        comentario
    } = dados;

    const [resultado] = await db.execute(
        `INSERT INTO avaliacoes
        (pedido_id, cliente_id, colaborador_id, nota, comentario)
        VALUES (?, ?, ?, ?, ?)`,
        [
            pedido_id,
            cliente_id,
            colaborador_id,
            nota,
            comentario || null
        ]
    );

    return resultado.insertId;
}

async function buscarAvaliacaoPorId(id) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM avaliacoes
         WHERE id = ?`,
        [id]
    );

    return resultado[0] || null;
}

async function listarAvaliacoes(colaborador_id) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM avaliacoes
         WHERE colaborador_id = ?
         ORDER BY criado_em DESC`,
        [colaborador_id]
    );

    return resultado;
}

async function calcularMediaAvaliacoes(colaborador_id, conexaoTransacao = null) {
    const db = conexaoTransacao || conexao;

    const [resultado] = await db.execute(
        `SELECT COALESCE(AVG(nota), 0) AS media
         FROM avaliacoes
         WHERE colaborador_id = ?`,
        [colaborador_id]
    );

    return resultado[0].media;
}

async function buscarAvaliacaoPorPedido(pedido_id, conexaoTransacao = null) {
    const db = conexaoTransacao || conexao;

    const [resultado] = await db.execute(
        `SELECT *
         FROM avaliacoes
         WHERE pedido_id = ?`,
        [pedido_id]
    );

    return resultado[0] || null;
}

module.exports = {
    cadastrarAvaliacao,
    buscarAvaliacaoPorId,
    listarAvaliacoes,
    calcularMediaAvaliacoes,
    buscarAvaliacaoPorPedido
};
