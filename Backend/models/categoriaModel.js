
const { conexao } = require('../connection/db.js');

// Cadastrar categoria
async function cadastrar(dados) {
    const { nome, slug, icone } = dados;

    const [resultado] = await conexao.execute(
        `INSERT INTO categorias (nome, slug, icone)
         VALUES (?, ?, ?)`,
        [nome, slug, icone || null]
    );

    return resultado.insertId;
}

// Listar todas as categorias
async function listarTodas() {
    const [resultado] = await conexao.execute(
        `SELECT id, nome, slug, icone
         FROM categorias
         ORDER BY nome ASC`
    );

    return resultado;
}

// Buscar categoria pelo ID
async function buscarPorId(id) {
    const [resultado] = await conexao.execute(
        `SELECT id, nome, slug, icone
         FROM categorias
         WHERE id = ?`,
        [id]
    );

    return resultado[0];
}

// Buscar categoria pelo slug
async function buscarPorSlug(slug) {
    const [resultado] = await conexao.execute(
        `SELECT id, nome, slug, icone
         FROM categorias
         WHERE slug = ?`,
        [slug]
    );

    return resultado[0];
}

// Atualizar categoria
async function atualizar(id, dados) {
    const { nome, slug, icone } = dados;

    const [resultado] = await conexao.execute(
        `UPDATE categorias
         SET nome = ?, slug = ?, icone = ?
         WHERE id = ?`,
        [nome, slug, icone || null, id]
    );

    return resultado.affectedRows;
}

// Excluir categoria
async function excluir(id) {
    const [resultado] = await conexao.execute(
        `DELETE FROM categorias
         WHERE id = ?`,
        [id]
    );

    return resultado.affectedRows;
}

module.exports = {
    cadastrar,
    listarTodas,
    buscarPorId,
    buscarPorSlug,
    atualizar,
    excluir
};
