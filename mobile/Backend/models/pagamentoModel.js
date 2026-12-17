const { conexao } = require("../connection/db.js");

// ======================================================
// PAGAMENTOS
// ======================================================

async function cadastrar(dados, conexaoTransacao = conexao) {
    const {
        pedido_id,
        valor,
        comissao,
        percentual_comissao,
        taxa_gateway,
        valor_repasse,
        metodo,
        id_transacao,
        idempotency_key
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO pagamentos (
            pedido_id,
            valor,
            comissao,
            percentual_comissao,
            taxa_gateway,
            valor_repasse,
            metodo,
            id_transacao,
            idempotency_key
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            pedido_id,
            valor,
            comissao,
            percentual_comissao,
            taxa_gateway ?? null,
            valor_repasse ?? null,
            metodo,
            id_transacao ?? null,
            idempotency_key ?? null
        ]
    );

    return resultado.insertId;
}

async function buscarPorId(id, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM pagamentos
         WHERE id = ?
         LIMIT 1`,
        [id]
    );

    return resultado[0] || null;
}

async function buscarPorPedidoId(pedido_id, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM pagamentos
         WHERE pedido_id = ?
         ORDER BY criado_em DESC`,
        [pedido_id]
    );

    return resultado;
}

async function buscarPorTransacao(idTransacao, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM pagamentos
         WHERE id_transacao = ?
         LIMIT 1`,
        [idTransacao]
    );

    return resultado[0] || null;
}

async function buscarPorChaveIdempotencia(chave, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM pagamentos
         WHERE idempotency_key = ?
         LIMIT 1`,
        [chave]
    );

    return resultado[0] || null;
}

async function atualizarStatus(
    id,
    status,
    pago_em = null,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE pagamentos
         SET status = ?,
             pago_em = COALESCE(?, pago_em)
         WHERE id = ?`,
        [status, pago_em, id]
    );

    return resultado.affectedRows > 0;
}

async function buscarPorIdComPedido(id, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT
            p.id AS pagamento_id,
            p.pedido_id,
            p.valor AS valor_pagamento,
            p.comissao,
            p.percentual_comissao,
            p.taxa_gateway,
            p.valor_repasse,
            p.metodo,
            p.status AS status_pagamento,
            p.id_transacao,
            p.idempotency_key,
            p.pago_em,
            p.status_repasse,
            p.id_repasse,
            p.repasse_em,
            p.criado_em AS pagamento_criado_em,
            p.atualizado_em AS pagamento_atualizado_em,

            ped.id AS pedido_id_relacionado,
            ped.cliente_id,
            ped.colaborador_id,
            ped.servico_id,
            ped.endereco_id,
            ped.data_agendada,
            ped.observacoes,
            ped.valor_total AS valor_total_pedido,
            ped.status AS status_pedido,
            ped.criado_em AS pedido_criado_em

         FROM pagamentos p
         INNER JOIN pedidos ped
            ON p.pedido_id = ped.id

         WHERE p.id = ?
         LIMIT 1`,
        [id]
    );

    return resultado[0] || null;
}

async function atualizarRepasse(id, dados, conexaoTransacao = conexao) {
    const {
        taxa_gateway,
        valor_repasse,
        status_repasse,
        id_repasse,
        repasse_em
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `UPDATE pagamentos
         SET taxa_gateway = COALESCE(?, taxa_gateway),
             valor_repasse = COALESCE(?, valor_repasse),
             status_repasse = ?,
             id_repasse = COALESCE(?, id_repasse),
             repasse_em = COALESCE(?, repasse_em)
         WHERE id = ?`,
        [
            taxa_gateway ?? null,
            valor_repasse ?? null,
            status_repasse,
            id_repasse ?? null,
            repasse_em ?? null,
            id
        ]
    );

    return resultado.affectedRows > 0;
}

// ======================================================
// RESERVAS DE PAGAMENTO
// ======================================================

async function buscarReservaPorPedidoId(
    pedidoId,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM pedido_pagamento_reservas
         WHERE pedido_id = ?
         LIMIT 1`,
        [pedidoId]
    );

    return resultado[0] || null;
}

async function buscarReservaPorChaveIdempotencia(
    chave,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM pedido_pagamento_reservas
         WHERE idempotency_key = ?
         LIMIT 1`,
        [chave]
    );

    return resultado[0] || null;
}

async function buscarReservaPorTransacao(
    idTransacao,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT
            r.*,
            p.colaborador_id,
            p.valor_total
         FROM pedido_pagamento_reservas r
         INNER JOIN pedidos p
            ON p.id = r.pedido_id
         WHERE r.id_transacao = ?
         LIMIT 1`,
        [idTransacao]
    );

    return resultado[0] || null;
}

async function buscarReservasParaReconciliacao(
    minutos = 5,
    limite = 50,
    conexaoTransacao = conexao
) {
    const intervalo = Number(minutos);
    const quantidade = Number(limite);

    if (
        !Number.isInteger(intervalo) ||
        intervalo < 1 ||
        !Number.isInteger(quantidade) ||
        quantidade < 1 ||
        quantidade > 200
    ) {
        throw new Error("Parâmetros de reconciliação inválidos.");
    }

    const [resultado] = await conexaoTransacao.execute(
        `SELECT
            r.*,
            p.colaborador_id,
            p.valor_total
         FROM pedido_pagamento_reservas r
         INNER JOIN pedidos p
            ON p.id = r.pedido_id
         WHERE r.status = 'processando'
           AND r.criado_em <= DATE_SUB(
                CURRENT_TIMESTAMP,
                INTERVAL ? MINUTE
           )
         ORDER BY r.criado_em ASC
         LIMIT ?`,
        [intervalo, quantidade]
    );

    return resultado;
}

async function criarReserva(dados, conexaoTransacao = conexao) {
    const {
        pedido_id,
        idempotency_key
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO pedido_pagamento_reservas (
            pedido_id,
            idempotency_key,
            status
        ) VALUES (?, ?, 'processando')`,
        [
            pedido_id,
            idempotency_key
        ]
    );

    return resultado.insertId;
}

async function atualizarReserva(
    pedidoId,
    dados,
    conexaoTransacao = conexao
) {
    const {
        status,
        id_transacao,
        idempotency_key
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `UPDATE pedido_pagamento_reservas
         SET status = ?,
             id_transacao = ?,
             idempotency_key = COALESCE(?, idempotency_key)
         WHERE pedido_id = ?`,
        [
            status,
            id_transacao ?? null,
            idempotency_key ?? null,
            pedidoId
        ]
    );

    return resultado.affectedRows > 0;
}

async function reiniciarReserva(
    pedidoId,
    novaChave,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE pedido_pagamento_reservas
         SET idempotency_key = ?,
             status = 'processando',
             id_transacao = NULL
         WHERE pedido_id = ?
           AND status = 'falhou'`,
        [
            novaChave,
            pedidoId
        ]
    );

    return resultado.affectedRows > 0;
}

async function liberarReservaPorFalha(
    pedidoId,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE pedido_pagamento_reservas
         SET status = 'falhou',
             id_transacao = NULL
         WHERE pedido_id = ?
           AND status = 'processando'`,
        [pedidoId]
    );

    return resultado.affectedRows > 0;
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    cadastrar,
    buscarPorId,
    buscarPorPedidoId,
    buscarPorTransacao,
    buscarPorChaveIdempotencia,
    atualizarStatus,
    buscarPorIdComPedido,
    atualizarRepasse,

    buscarReservaPorPedidoId,
    buscarReservaPorChaveIdempotencia,
    buscarReservaPorTransacao,
    buscarReservasParaReconciliacao,
    criarReserva,
    atualizarReserva,
    reiniciarReserva,
    liberarReservaPorFalha
};