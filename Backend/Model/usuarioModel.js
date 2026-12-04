
const { conexao } = require('../connection/db.js');

async function buscarPorEmail(email) {
    const [resultado] = await conexao.execute(
        `SELECT id, nome, email, senha_hash, telefone, tipo, ativo, criado_em
         FROM usuarios
         WHERE email = ?`,
        [email]
    );

    return resultado[0];
}

async function buscarPorId(id) {
    const [resultado] = await conexao.execute(
        `SELECT id, nome, email, telefone, tipo, ativo, criado_em
         FROM usuarios
         WHERE id = ?`,
        [id]
    );

    return resultado[0];
}

async function cadastrar(dados) {
    const { nome, email, senha_hash, telefone, tipo } = dados;

    const [resultado] = await conexao.execute(
        `INSERT INTO usuarios
        (nome, email, senha_hash, telefone, tipo)
        VALUES (?, ?, ?, ?, ?)`,
        [nome, email, senha_hash, telefone, tipo]
    );

    return resultado.insertId;
}

async function atualizarPerfil(id, dados) {
    const { nome, email, telefone } = dados;

    const [resultado] = await conexao.execute(
        `UPDATE usuarios
         SET nome = ?, email = ?, telefone = ?
         WHERE id = ?`,
        [nome, email, telefone, id]
    );

    return resultado.affectedRows;
}

async function atualizarSenha(id, senhaHash) {
    const [resultado] = await conexao.execute(
        `UPDATE usuarios
         SET senha_hash = ?
         WHERE id = ?`,
        [senhaHash, id]
    );

    return resultado.affectedRows;
}

// Atualização de senha utilizando uma transação
async function atualizarSenhaNaTransacao(id, senhaHash, conexaoTransacao) {
    const [resultado] = await conexaoTransacao.execute(
        `UPDATE usuarios
         SET senha_hash = ?
         WHERE id = ?`,
        [senhaHash, id]
    );

    return resultado.affectedRows;
}


async function cadastrarNaTransacao(dados, conexaoTransacao) {
    const {
        nome,
        email,
        senha_hash,
        telefone,
        tipo
    } = dados;

    const [resultado] = await conexaoTransacao.execute(
        `INSERT INTO usuarios
        (nome, email, senha_hash, telefone, tipo)
        VALUES (?, ?, ?, ?, ?)`,
        [nome, email, senha_hash, telefone, tipo]
    );

    return resultado.insertId;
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
