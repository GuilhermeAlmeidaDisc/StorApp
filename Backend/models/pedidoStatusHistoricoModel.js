
const { conexao } = require('../connection/db.js');

async function registrar(dados, conexaoTransacao) {
    const {
        pedido_id,
        status_anterior,
        status_novo,
        usuario_id,
        observacao
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO pedido_status_historico (
            pedido_id,
            status_anterior,
            status_novo,
            usuario_id,
            observacao
        ) VALUES (?, ?, ?, ?, ?)`,
        [
            pedido_id,
            status_anterior || null,
            status_novo,
            usuario_id,
            observacao || null
        ]
    );

    return resultado.insertId;
}

async function listarPorPedido(pedidoId) {
    const [resultado] = await conexao.execute(
        `SELECT
            h.id,
            h.pedido_id,
            h.status_anterior,
            h.status_novo,
            h.usuario_id,
            u.nome AS nome_usuario,
            h.observacao,
            h.criado_em
        FROM pedido_status_historico h
        INNER JOIN usuarios u
            ON u.id = h.usuario_id
        WHERE h.pedido_id = ?
        ORDER BY h.criado_em ASC, h.id ASC`,
        [pedidoId]
    );

    return resultado;
}

module.exports = {
    registrar,
    listarPorPedido
};
