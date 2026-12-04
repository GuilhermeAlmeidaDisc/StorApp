const { conexao } = require('../connection/db.js');

async function criar(usuarioId, codigoHash, expiraEm) {
    const [resultado] = await conexao.execute(
        `INSERT INTO recuperacao_senha
        (usuario_id, codigo_hash, expira_em)
        VALUES (?, ?, ?)`,
        [usuarioId, codigoHash, expiraEm]
    );

    return resultado.insertId;
}

async function buscarUltimo(usuarioId) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM recuperacao_senha
         WHERE usuario_id = ?
         AND usado = 0
         ORDER BY criado_em DESC
         LIMIT 1`,
        [usuarioId]
    );

    return resultado[0];
}

async function marcarComoUsado(id) {
    const [resultado] = await conexao.execute(
        `UPDATE recuperacao_senha
         SET usado = 1
         WHERE id = ?`,
        [id]
    );

    return resultado.affectedRows;
}

async function invalidarAnteriores(usuarioId) {
    const [resultado] = await conexao.execute(
        `UPDATE recuperacao_senha
         SET usado = 1
         WHERE usuario_id = ?
         AND usado = 0`,
        [usuarioId]
    );

    return resultado.affectedRows;
}


async function incrementarTentativas(id) {
    const [resultado] = await conexao.execute(
        `UPDATE recuperacao_senha
         SET tentativas = tentativas + 1,
             usado = CASE
                 WHEN tentativas + 1 >= 5 THEN 1
                 ELSE usado
             END
         WHERE id = ?
         AND usado = 0`,
        [id]
    );

    return resultado.affectedRows;
}

async function codigoExpirado(id) {
    const [resultado] = await conexao.execute(
        `SELECT id
         FROM recuperacao_senha
         WHERE id = ?
         AND expira_em <= NOW()`,
        [id]
    );

    return resultado.length > 0;
}


async function buscarUltimoParaAtualizar(usuarioId, conexaoTransacao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT *
         FROM recuperacao_senha
         WHERE usuario_id = ?
         AND usado = 0
         ORDER BY criado_em DESC
         LIMIT 1
         FOR UPDATE`,
        [usuarioId]
    );

    return resultado[0];
}


async function marcarComoUsadoNaTransacao(id, conexaoTransacao) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE recuperacao_senha
         SET usado = 1
         WHERE id = ?
         AND usado = 0`,
        [id]
    );

    return resultado.affectedRows;
}

async function incrementarTentativasNaTransacao(id, conexaoTransacao) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE recuperacao_senha
         SET tentativas = tentativas + 1,
             usado = CASE
                 WHEN tentativas + 1 >= 5 THEN 1
                 ELSE usado
             END
         WHERE id = ?
         AND usado = 0`,
        [id]
    );

    return resultado.affectedRows;
}


async function atualizarSenhaNaTransacao(id, senhaHash, conexaoTransacao) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE usuarios
         SET senha_hash = ?
         WHERE id = ?`,
        [senhaHash, id]
    );

    return resultado.affectedRows;
}


async function codigoExpiradoNaTransacao(id, conexaoTransacao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT expira_em <= NOW() AS expirado
         FROM recuperacao_senha
         WHERE id = ?`,
        [id]
    );

    return resultado.length > 0 && Boolean(resultado[0].expirado);
}

module.exports = {
    criar,
    buscarUltimo,
    marcarComoUsado,
    invalidarAnteriores,
    incrementarTentativas,
    codigoExpirado,
    buscarUltimoParaAtualizar,
    marcarComoUsadoNaTransacao,
    incrementarTentativasNaTransacao,
    atualizarSenhaNaTransacao,
    codigoExpiradoNaTransacao
};
