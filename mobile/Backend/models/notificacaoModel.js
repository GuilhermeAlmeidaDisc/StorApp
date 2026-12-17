
const { conexao } = require('../connection/db.js');

// ======================================================
// CADASTRAR NOTIFICAÇÃO
// ======================================================

async function cadastrar(dados, conexaoTransacao = conexao) {
    const {
        usuario_id,
        tipo,
        titulo,
        mensagem,
        referencia_tipo,
        referencia_id
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO notificacoes (
            usuario_id,
            tipo,
            titulo,
            mensagem,
            referencia_tipo,
            referencia_id
        )
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            usuario_id,
            tipo,
            titulo,
            mensagem,
            referencia_tipo ?? null,
            referencia_id ?? null
        ]
    );

    return resultado.insertId;
}

// ======================================================
// BUSCAR NOTIFICAÇÃO POR ID
// ======================================================

async function buscarPorId(id, conexaoTransacao = conexao) {
    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            id,
            usuario_id,
            tipo,
            titulo,
            mensagem,
            referencia_tipo,
            referencia_id,
            lida_em,
            criada_em
         FROM notificacoes
         WHERE id = ?
         LIMIT 1`,
        [id]
    );

    return linhas[0] || null;
}

// ======================================================
// LISTAR NOTIFICAÇÕES DE UM USUÁRIO
// ======================================================

async function listarPorUsuario(
    usuarioId,
    limite = 30,
    deslocamento = 0,
    conexaoTransacao = conexao
) {
    const [linhas] = await conexaoTransacao.execute(
        `SELECT
            id,
            usuario_id,
            tipo,
            titulo,
            mensagem,
            referencia_tipo,
            referencia_id,
            lida_em,
            criada_em
         FROM notificacoes
         WHERE usuario_id = ?
         ORDER BY criada_em DESC, id DESC
         LIMIT ? OFFSET ?`,
        [usuarioId, limite, deslocamento]
    );

    return linhas;
}

// ======================================================
// CONTAR NOTIFICAÇÕES NÃO LIDAS
// ======================================================

async function contarNaoLidas(
    usuarioId,
    conexaoTransacao = conexao
) {
    const [linhas] = await conexaoTransacao.execute(
        `SELECT COUNT(*) AS total
         FROM notificacoes
         WHERE usuario_id = ?
           AND lida_em IS NULL`,
        [usuarioId]
    );

    return Number(linhas[0].total);
}

// ======================================================
// MARCAR UMA NOTIFICAÇÃO COMO LIDA
// ======================================================

async function marcarComoLida(
    id,
    usuarioId,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE notificacoes
         SET lida_em = CURRENT_TIMESTAMP
         WHERE id = ?
           AND usuario_id = ?
           AND lida_em IS NULL`,
        [id, usuarioId]
    );

    return resultado.affectedRows;
}

// ======================================================
// MARCAR TODAS COMO LIDAS
// ======================================================

async function marcarTodasComoLidas(
    usuarioId,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE notificacoes
         SET lida_em = CURRENT_TIMESTAMP
         WHERE usuario_id = ?
           AND lida_em IS NULL`,
        [usuarioId]
    );

    return resultado.affectedRows;
}

// ======================================================
// EXCLUIR NOTIFICAÇÃO
// ======================================================

async function excluir(
    id,
    usuarioId,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        `DELETE FROM notificacoes
         WHERE id = ?
           AND usuario_id = ?`,
        [id, usuarioId]
    );

    return resultado.affectedRows;
}

// ======================================================
// EXCLUIR NOTIFICAÇÕES ANTIGAS JÁ LIDAS
// ======================================================

async function excluirAntigas(
    dias = 90,
    conexaoTransacao = conexao
) {
    const quantidadeDias = Number(dias);

    if (
        !Number.isSafeInteger(quantidadeDias) ||
        quantidadeDias < 1 ||
        quantidadeDias > 3650
    ) {
        throw new Error(
            'O período de exclusão deve ser um inteiro entre 1 e 3650 dias.'
        );
    }

    const [resultado] = await conexaoTransacao.execute(
        `DELETE FROM notificacoes
         WHERE lida_em IS NOT NULL
           AND lida_em < DATE_SUB(
               CURRENT_TIMESTAMP,
               INTERVAL ? DAY
           )`,
        [quantidadeDias]
    );

    return resultado.affectedRows;
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    cadastrar,
    buscarPorId,
    listarPorUsuario,
    contarNaoLidas,
    marcarComoLida,
    marcarTodasComoLidas,
    excluir,
    excluirAntigas
};
