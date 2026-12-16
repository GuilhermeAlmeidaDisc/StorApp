
const { conexao } = require('../connection/db.js');

async function cadastrar(dados, conexaoTransacao = conexao) {
    const { usuario_id, bio, cidade, uf } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO colaboradores
         (usuario_id, bio, cidade, uf)
         VALUES (?, ?, ?, ?)`,
        [usuario_id, bio || null, cidade || null, uf || null]
    );

    return resultado.insertId;
}

async function buscarPorUsuarioId(usuarioId, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT
            id, usuario_id, bio, cidade, uf,
            media_avaliacao, verificado
         FROM colaboradores
         WHERE usuario_id = ?`,
        [usuarioId]
    );

    return resultado[0];
}

async function buscarPorId(colaboradorId, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT
            id, usuario_id, bio, cidade, uf,
            media_avaliacao, verificado
         FROM colaboradores
         WHERE id = ?`,
        [colaboradorId]
    );

    return resultado[0];
}

async function buscarPerfilPublico(colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT c.id, c.bio, c.cidade, c.uf, c.media_avaliacao, c.verificado,
                u.nome AS nome_colaborador
         FROM colaboradores c
         INNER JOIN usuarios u ON u.id = c.usuario_id
         WHERE c.id = ? AND u.ativo = 1 AND u.tipo = 'colaborador'`,
        [colaboradorId]
    );
    return resultado[0] || null;
}

async function atualizarPerfil(usuarioId, dados, conexaoTransacao = conexao) {
    const { bio, cidade, uf } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `UPDATE colaboradores
         SET bio = ?, cidade = ?, uf = ?
         WHERE usuario_id = ?`,
        [bio, cidade, uf, usuarioId]
    );

    return resultado.affectedRows;
}

async function atualizarMediaAvaliacao(colaboradorId, novaMedia, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE colaboradores
         SET media_avaliacao = ?
         WHERE id = ?`,
        [novaMedia, colaboradorId]
    );

    return resultado.affectedRows;
}

// Buscar colaboradores próximos
async function buscarColaboradoresProximos(
    latitude,
    longitude,
    raioKm = 10,
    conexaoTransacao = conexao
) {
    const [resultado] = await conexaoTransacao.execute(
        'CALL sp_buscar_colaboradores_proximos(?, ?, ?)',
        [latitude, longitude, raioKm]
    );

    return resultado[0];
}

module.exports = {
    cadastrar,
    buscarPorUsuarioId,
    buscarPorId,
    buscarPerfilPublico,
    atualizarPerfil,
    atualizarMediaAvaliacao,
    buscarColaboradoresProximos
};