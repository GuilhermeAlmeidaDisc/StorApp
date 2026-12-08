const { conexao } = require('../connection/db.js');

async function cadastrar(dados, conexaoTransacao) {
    const {
        usuario_id,
        bio,
        cidade,
        uf
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO colaboradores
        (usuario_id, bio, cidade, uf)
        VALUES (?, ?, ?, ?)`,
        [
            usuario_id,
            bio || null,
            cidade || null,
            uf || null
        ]
    );

    return resultado.insertId;
}


async function buscarPorUsuarioId(usuarioId) {
    const [resultado] = await conexao.execute(
        `SELECT
            id,
            usuario_id,
            bio,
            cidade,
            uf,
            media_avaliacao,
            verificado
         FROM colaboradores
         WHERE usuario_id = ?`,
        [usuarioId]
    );

    return resultado[0];
}

async function buscarPorId(colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT
            id,
            usuario_id,
            bio,
            cidade,
            uf,
            media_avaliacao,
            verificado
         FROM colaboradores
         WHERE id = ?`,
        [colaboradorId]
    );

    return resultado[0];
}


async function atualizarPerfil(usuarioId, dados) {
    const {
        bio,
        cidade,
        uf
    } = dados;

    const [resultado] = await conexao.execute(
        `UPDATE colaboradores
         SET bio = ?, cidade = ?, uf = ?
         WHERE usuario_id = ?`,
        [
            bio,
            cidade,
            uf,
            usuarioId
        ]
    );

    return resultado.affectedRows;
}

async function atualizarMediaAvaliacao(colaboradorId, novaMedia, conexaoTransacao = null) {
    const db = conexaoTransacao || conexao;

    const [resultado] = await db.execute(
        `UPDATE colaboradores
         SET media_avaliacao = ?
         WHERE id = ?`,
        [novaMedia, colaboradorId]
    );

    return resultado.affectedRows;
}

module.exports = {
    cadastrar,
    buscarPorUsuarioId,
    atualizarPerfil,
    atualizarMediaAvaliacao,
    buscarPorId
};
