const { conexao } = require('../connection/db.js');

async function adicionarFavorito(clienteId, colaboradorId) {
    const [resultado] = await conexao.execute(
        `INSERT INTO favoritos (cliente_id, colaborador_id)
         VALUES (?, ?)`,
        [clienteId, colaboradorId]
    );
    return resultado;
}

async function listarFavoritos(clienteId) {
    const [resultado] = await conexao.execute(
        `SELECT
            f.cliente_id,
            f.colaborador_id,
            u.nome,
            c.bio,
            c.cidade,
            c.uf,
            c.media_avaliacao,
            c.verificado
        FROM favoritos f
        INNER JOIN colaboradores c
            ON f.colaborador_id = c.id
        INNER JOIN usuarios u
            ON c.usuario_id = u.id
        WHERE f.cliente_id = ?
          AND u.ativo = 1`,
        [clienteId]
    );

    return resultado;
}

async function removerFavorito(clienteId, colaboradorId) {
    const [resultado] = await conexao.execute(
        `DELETE FROM favoritos
         WHERE cliente_id = ? AND colaborador_id = ?`,
        [clienteId, colaboradorId]
    );
    return resultado;
}

module.exports = {
    adicionarFavorito,
    listarFavoritos,
    removerFavorito
};