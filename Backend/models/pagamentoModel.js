
const { conexao } = require('../connection/db.js');

// Cadastrar pagamento
async function cadastrar(dados) {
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

    const [resultado] = await conexao.execute(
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
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

// Buscar pagamento pelo ID
async function buscarPorId(id) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM pagamentos
         WHERE id = ?
         LIMIT 1`,
        [id]
    );

    return resultado[0] || null;
}

// Buscar todos os pagamentos de um pedido
async function buscarPorPedidoId(pedido_id) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM pagamentos
         WHERE pedido_id = ?
         ORDER BY criado_em DESC`,
        [pedido_id]
    );

    return resultado;
}

// Buscar pagamento pelo ID da transação no gateway
async function buscarPorTransacao(idTransacao) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM pagamentos
         WHERE id_transacao = ?
         LIMIT 1`,
        [idTransacao]
    );

    return resultado[0] || null;
}

// Atualizar status do pagamento
async function atualizarStatus(id, status, pago_em = null) {
    const [resultado] = await conexao.execute(
        `UPDATE pagamentos
         SET status = ?,
             pago_em = COALESCE(?, pago_em)
         WHERE id = ?`,
        [status, pago_em, id]
    );

    return resultado.affectedRows > 0;
}

// Buscar pagamento junto com os dados do pedido
async function buscarPorIdComPedido(id) {
    const [resultado] = await conexao.execute(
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

// Atualizar informações do repasse
async function atualizarRepasse(id, dados) {
    const {
        taxa_gateway,
        valor_repasse,
        status_repasse,
        id_repasse,
        repasse_em
    } = dados;

    const [resultado] = await conexao.execute(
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

async function buscarPorChaveIdempotencia(chave) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM pagamentos
         WHERE idempotency_key = ?
         LIMIT 1`,
        [chave]
    );

    return resultado[0] || null;
}

module.exports = {
    cadastrar,
    buscarPorId,
    buscarPorPedidoId,
    buscarPorTransacao,
    atualizarStatus,
    buscarPorIdComPedido,
    atualizarRepasse,
    buscarPorChaveIdempotencia
};
