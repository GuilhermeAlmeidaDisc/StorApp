
const { conexao } = require('../connection/db.js');

// Cadastrar pedido
async function cadastrar(dados, conexaoTransacao) {
    const {
        cliente_id,
        colaborador_id,
        servico_id,
        endereco_id,
        data_agendada,
        observacoes,
        valor_total
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO pedidos (
            cliente_id,
            colaborador_id,
            servico_id,
            endereco_id,
            data_agendada,
            observacoes,
            valor_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            cliente_id,
            colaborador_id,
            servico_id,
            endereco_id,
            data_agendada,
            observacoes || null,
            valor_total
        ]
    );

    return resultado.insertId;
}

// Buscar pedido por ID
async function buscarPorId(pedidoId) {
    const [resultado] = await conexao.execute(
        `SELECT
            p.*,
            u.nome AS nome_cliente,
            u.email AS email_cliente,
            col.usuario_id AS usuario_colaborador_id,
            uc.nome AS nome_colaborador,
            s.titulo AS titulo_servico
         FROM pedidos p
         INNER JOIN usuarios u ON u.id = p.cliente_id
         INNER JOIN colaboradores col ON col.id = p.colaborador_id
         INNER JOIN usuarios uc ON uc.id = col.usuario_id
         INNER JOIN servicos s ON s.id = p.servico_id
         WHERE p.id = ?`,
        [pedidoId]
    );

    return resultado[0] || null;
}

// Buscar pedido bloqueando a linha para atualização
async function buscarPorIdParaAtualizacao(pedidoId, conexaoTransacao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM pedidos
         WHERE id = ?
         FOR UPDATE`,
        [pedidoId]
    );

    return resultado[0] || null;
}

// Buscar pedido pertencente ao cliente
async function buscarPorIdDoCliente(pedidoId, clienteId) {
    const [resultado] = await conexao.execute(
        `SELECT
            p.*,
            col.usuario_id AS usuario_colaborador_id,
            uc.nome AS nome_colaborador,
            s.titulo AS titulo_servico
         FROM pedidos p
         INNER JOIN colaboradores col ON col.id = p.colaborador_id
         INNER JOIN usuarios uc ON uc.id = col.usuario_id
         INNER JOIN servicos s ON s.id = p.servico_id
         WHERE p.id = ?
         AND p.cliente_id = ?`,
        [pedidoId, clienteId]
    );

    return resultado[0] || null;
}

// Buscar pedido pertencente ao colaborador
async function buscarPorIdDoColaborador(pedidoId, colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT
            p.*,
            u.nome AS nome_cliente,
            u.email AS email_cliente,
            s.titulo AS titulo_servico,
            s.tipo_preco AS tipo_preco,
            s.preco AS preco_servico,
            e.cep AS cep,
            e.rua AS rua,
            e.numero AS numero,
            e.complemento AS complemento,
            e.bairro AS bairro,
            e.cidade AS cidade,
            e.uf AS uf
         FROM pedidos p
         INNER JOIN usuarios u ON u.id = p.cliente_id
         INNER JOIN servicos s ON s.id = p.servico_id
         LEFT JOIN enderecos e ON e.id = p.endereco_id
         WHERE p.id = ?
         AND p.colaborador_id = ?`,
        [pedidoId, colaboradorId]
    );

    return resultado[0] || null;
}

// Listar pedidos do cliente
async function listarPorCliente(clienteId) {
    const [resultado] = await conexao.execute(
        `SELECT
            p.*,
            col.usuario_id AS usuario_colaborador_id,
            uc.nome AS nome_colaborador,
            s.titulo AS titulo_servico
         FROM pedidos p
         INNER JOIN colaboradores col ON col.id = p.colaborador_id
         INNER JOIN usuarios uc ON uc.id = col.usuario_id
         INNER JOIN servicos s ON s.id = p.servico_id
         WHERE p.cliente_id = ?
         ORDER BY p.criado_em DESC`,
        [clienteId]
    );

    return resultado;
}

// Listar pedidos recebidos pelo colaborador
async function listarPorColaborador(colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT
            p.*,
            u.nome AS nome_cliente,
            s.titulo AS titulo_servico,
            s.tipo_preco AS tipo_preco,
            s.preco AS preco_servico,
            e.cep AS cep,
            e.rua AS rua,
            e.numero AS numero,
            e.complemento AS complemento,
            e.bairro AS bairro,
            e.cidade AS cidade,
            e.uf AS uf
         FROM pedidos p
         INNER JOIN usuarios u ON u.id = p.cliente_id
         INNER JOIN servicos s ON s.id = p.servico_id
         LEFT JOIN enderecos e ON e.id = p.endereco_id
         WHERE p.colaborador_id = ?
         ORDER BY p.criado_em DESC`,
        [colaboradorId]
    );

    return resultado;
}

// Atualizar status e, opcionalmente, valor negociado
async function atualizarStatus(
    pedidoId,
    status,
    conexaoTransacao,
    valorTotal
) {
    let resultado;

    if (valorTotal !== undefined) {
        [resultado] = await conexaoTransacao.execute(
            `UPDATE pedidos
             SET status = ?, valor_total = ?
             WHERE id = ?`,
            [status, valorTotal, pedidoId]
        );
    } else {
        [resultado] = await conexaoTransacao.execute(
            `UPDATE pedidos
             SET status = ?
             WHERE id = ?`,
            [status, pedidoId]
        );
    }

    return resultado.affectedRows;
}

module.exports = {
    cadastrar,
    buscarPorId,
    buscarPorIdParaAtualizacao,
    buscarPorIdDoCliente,
    buscarPorIdDoColaborador,
    listarPorCliente,
    listarPorColaborador,
    atualizarStatus
};
