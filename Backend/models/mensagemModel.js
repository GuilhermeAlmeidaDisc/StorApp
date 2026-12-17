
const { conexao } = require('../connection/db.js');

function validarId(id, campo = 'ID') {
    const numero = Number(id);

    if (
        id === undefined ||
        id === null ||
        String(id).trim() === '' ||
        !Number.isSafeInteger(numero) ||
        numero <= 0
    ) {
        throw new Error(`${campo} inválido no Model.`);
    }

    return numero;
}

function validarPaginacao(limite, deslocamento) {
    const nLimite = Number(limite);
    const nDeslocamento = Number(deslocamento);

    if (
        !Number.isSafeInteger(nLimite) ||
        nLimite < 1 ||
        nLimite > 100
    ) {
        throw new Error('Limite de paginação inválido no Model.');
    }

    if (
        !Number.isSafeInteger(nDeslocamento) ||
        nDeslocamento < 0
    ) {
        throw new Error('Deslocamento inválido no Model.');
    }

    return {
        limite: nLimite,
        deslocamento: nDeslocamento
    };
}

async function criarConversa(pedidoId, conexaoTransacao = conexao) {
    pedidoId = validarId(pedidoId, 'ID do pedido');

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO conversas (pedido_id)
         VALUES (?)
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
        [pedidoId]
    );

    return resultado.insertId;
}

async function buscarConversaPorId(id, conexaoTransacao = conexao) {
    id = validarId(id, 'ID da conversa');

    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            id,
            pedido_id,
            criada_em,
            atualizada_em
         FROM conversas
         WHERE id = ?
         LIMIT 1`,
        [id]
    );

    return linhas[0] || null;
}

async function buscarConversaPorPedidoId(pedidoId, conexaoTransacao = conexao) {
    pedidoId = validarId(pedidoId, 'ID do pedido');

    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            id,
            pedido_id,
            criada_em,
            atualizada_em
         FROM conversas
         WHERE pedido_id = ?
         LIMIT 1`,
        [pedidoId]
    );

    return linhas[0] || null;
}

async function criarMensagem(dados, conexaoTransacao = conexao) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new Error('Dados da mensagem inválidos no Model.');
    }

    const {
        conversa_id,
        remetente_id,
        conteudo
    } = dados;

    const conversaId = validarId(conversa_id, 'ID da conversa');
    const remetenteId = validarId(remetente_id, 'ID do remetente');

    if (typeof conteudo !== 'string' || !conteudo.trim()) {
        throw new Error('Conteúdo da mensagem inválido no Model.');
    }

    const texto = conteudo.trim();

    if (texto.length > 5000) {
        throw new Error('Conteúdo da mensagem excede o limite no Model.');
    }

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO mensagens (
            conversa_id,
            remetente_id,
            conteudo
         )
         VALUES (?, ?, ?)`,
        [conversaId, remetenteId, texto]
    );

    await conexaoTransacao.execute(
        `UPDATE conversas
         SET atualizada_em = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [conversaId]
    );

    return resultado.insertId;
}

async function buscarMensagemPorId(id, conexaoTransacao = conexao) {
    id = validarId(id, 'ID da mensagem');

    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            id,
            conversa_id,
            remetente_id,
            conteudo,
            lida_em,
            criada_em
         FROM mensagens
         WHERE id = ?
         LIMIT 1`,
        [id]
    );

    return linhas[0] || null;
}

async function listarMensagens(
    conversaId,
    limite = 30,
    deslocamento = 0,
    conexaoTransacao = conexao
) {
    conversaId = validarId(conversaId, 'ID da conversa');

    const paginacao = validarPaginacao(limite, deslocamento);

    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            id,
            conversa_id,
            remetente_id,
            conteudo,
            lida_em,
            criada_em
         FROM mensagens
         WHERE conversa_id = ?
         ORDER BY criada_em ASC, id ASC
         LIMIT ? OFFSET ?`,
        [
            conversaId,
            paginacao.limite,
            paginacao.deslocamento
        ]
    );

    return linhas;
}

async function marcarComoLidas(
    conversaId,
    usuarioId,
    conexaoTransacao = conexao
) {
    conversaId = validarId(conversaId, 'ID da conversa');
    usuarioId = validarId(usuarioId, 'ID do usuário');

    const [resultado] = await conexaoTransacao.execute(
        `UPDATE mensagens
         SET lida_em = CURRENT_TIMESTAMP
         WHERE conversa_id = ?
           AND remetente_id <> ?
           AND lida_em IS NULL`,
        [conversaId, usuarioId]
    );

    return resultado.affectedRows;
}

async function listarConversasPorUsuario(
    usuarioId,
    limite = 30,
    deslocamento = 0,
    conexaoTransacao = conexao
) {
    usuarioId = validarId(usuarioId, 'ID do usuário');

    const paginacao = validarPaginacao(limite, deslocamento);

    await conexaoTransacao.execute(
        `INSERT IGNORE INTO conversas (pedido_id)
         SELECT p.id
         FROM pedidos p
         INNER JOIN colaboradores col ON col.id = p.colaborador_id
         WHERE (p.cliente_id = ? OR col.usuario_id = ?)
           AND p.status NOT IN ('cancelado', 'recusado')
           AND NOT EXISTS (
               SELECT 1 FROM conversas c_existente
               WHERE c_existente.pedido_id = p.id
           )`,
        [usuarioId, usuarioId]
    );

    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            c.id,
            c.pedido_id,
            c.criada_em,
            c.atualizada_em,
            p.cliente_id,
            p.colaborador_id,
            CASE
                WHEN p.cliente_id = ? THEN 'cliente'
                ELSE 'colaborador'
            END AS meu_tipo,
            CASE
                WHEN p.cliente_id = ? THEN ucl.nome
                ELSE uc.nome
            END AS outro_participante,
            ultima.id AS ultima_mensagem_id,
            ultima.conteudo AS ultima_mensagem,
            ultima.remetente_id AS ultima_mensagem_remetente_id,
            ultima.criada_em AS ultima_mensagem_em,
            (
                SELECT COUNT(*)
                FROM mensagens m_nao_lidas
                WHERE m_nao_lidas.conversa_id = c.id
                  AND m_nao_lidas.remetente_id <> ?
                  AND m_nao_lidas.lida_em IS NULL
            ) AS mensagens_nao_lidas
         FROM conversas c
         INNER JOIN pedidos p
            ON p.id = c.pedido_id
         INNER JOIN colaboradores col
            ON col.id = p.colaborador_id
         INNER JOIN usuarios uc
            ON uc.id = p.cliente_id
         INNER JOIN usuarios ucl
            ON ucl.id = col.usuario_id
         LEFT JOIN mensagens ultima
            ON ultima.id = (
                SELECT m2.id
                FROM mensagens m2
                WHERE m2.conversa_id = c.id
                ORDER BY m2.criada_em DESC, m2.id DESC
                LIMIT 1
            )
         WHERE p.cliente_id = ?
            OR col.usuario_id = ?
         ORDER BY c.atualizada_em DESC, c.id DESC
         LIMIT ? OFFSET ?`,
        [
            usuarioId,
            usuarioId,
            usuarioId,
            usuarioId,
            usuarioId,
            paginacao.limite,
            paginacao.deslocamento
        ]
    );

    return linhas;
}

async function buscarParticipantesConversa(
    conversaId,
    conexaoTransacao = conexao
) {
    conversaId = validarId(conversaId, 'ID da conversa');

    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            c.id AS conversa_id,
            c.pedido_id,
            p.cliente_id,
            col.usuario_id AS colaborador_usuario_id,
            p.status AS pedido_status
         FROM conversas c
         INNER JOIN pedidos p
            ON p.id = c.pedido_id
         INNER JOIN colaboradores col
            ON col.id = p.colaborador_id
         WHERE c.id = ?
         LIMIT 1`,
        [conversaId]
    );

    return linhas[0] || null;
}

async function buscarPedidoComParticipantes(
    pedidoId,
    conexaoTransacao = conexao
) {
    pedidoId = validarId(pedidoId, 'ID do pedido');

    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            p.id,
            p.cliente_id,
            col.usuario_id AS colaborador_usuario_id,
            p.status
         FROM pedidos p
         INNER JOIN colaboradores col
            ON col.id = p.colaborador_id
         WHERE p.id = ?
         LIMIT 1`,
        [pedidoId]
    );

    return linhas[0] || null;
}

module.exports = {
    criarConversa,
    buscarConversaPorId,
    buscarConversaPorPedidoId,
    criarMensagem,
    buscarMensagemPorId,
    listarMensagens,
    marcarComoLidas,
    listarConversasPorUsuario,
    buscarParticipantesConversa,
    buscarPedidoComParticipantes
};
