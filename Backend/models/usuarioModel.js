
const { conexao } = require('../connection/db.js');

async function buscarPorEmail(email, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT id, nome, email, senha_hash, telefone, tipo, ativo, criado_em
         FROM usuarios
         WHERE email = ?`,
        [email]
    );

    return resultado[0];
}

async function buscarPorId(id, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `SELECT id, nome, email, telefone, tipo, ativo, criado_em
         FROM usuarios
         WHERE id = ?`,
        [id]
    );

    return resultado[0];
}

async function cadastrar(dados, conexaoTransacao = conexao) {
    const { nome, email, senha_hash, telefone, tipo } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO usuarios
         (nome, email, senha_hash, telefone, tipo)
         VALUES (?, ?, ?, ?, ?)`,
        [nome, email, senha_hash, telefone, tipo]
    );

    return resultado.insertId;
}

async function atualizarPerfil(id, dados, conexaoTransacao = conexao) {
    const { nome, email, telefone } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `UPDATE usuarios
         SET nome = ?, email = ?, telefone = ?
         WHERE id = ?`,
        [nome, email, telefone, id]
    );

    return resultado.affectedRows;
}

async function atualizarSenha(id, senhaHash, conexaoTransacao = conexao) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE usuarios
         SET senha_hash = ?
         WHERE id = ?`,
        [senhaHash, id]
    );

    return resultado.affectedRows;
}

async function atualizarSenhaNaTransacao(id, senhaHash, conexaoTransacao) {
    return atualizarSenha(id, senhaHash, conexaoTransacao);
}

async function cadastrarNaTransacao(dados, conexaoTransacao) {
    return cadastrar(dados, conexaoTransacao);
}

module.exports = {
    buscarPorEmail,
    buscarPorId,
    cadastrar,
    atualizarPerfil,
    atualizarSenha,
    atualizarSenhaNaTransacao,
    cadastrarNaTransacao
};
