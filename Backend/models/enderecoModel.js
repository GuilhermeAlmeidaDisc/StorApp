
const { conexao } = require('../connection/db.js');

// Cadastrar endereço
async function cadastrar(dados) {
    const {
        usuario_id,
        cep,
        rua,
        numero,
        complemento,
        bairro,
        cidade,
        uf
    } = dados;

    const [resultado] = await conexao.execute(
        `INSERT INTO enderecos (
            usuario_id,
            cep,
            rua,
            numero,
            complemento,
            bairro,
            cidade,
            uf
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            usuario_id,
            cep,
            rua,
            numero,
            complemento || null,
            bairro || null,
            cidade,
            uf
        ]
    );

    return resultado.insertId;
}

// Listar endereços ativos de um usuário
async function listarPorUsuario(usuarioId) {
    const [resultado] = await conexao.execute(
        `SELECT
            id,
            usuario_id,
            cep,
            rua,
            numero,
            complemento,
            bairro,
            cidade,
            uf,
            ativo
         FROM enderecos
         WHERE usuario_id = ? AND ativo = 1
         ORDER BY id DESC`,
        [usuarioId]
    );

    return resultado;
}

// Buscar endereço ativo pelo ID e usuário
async function buscarPorIdDoUsuario(enderecoId, usuarioId) {
    const [resultado] = await conexao.execute(
        `SELECT
            id,
            usuario_id,
            cep,
            rua,
            numero,
            complemento,
            bairro,
            cidade,
            uf,
            ativo
         FROM enderecos
         WHERE id = ? AND usuario_id = ? AND ativo = 1`,
        [enderecoId, usuarioId]
    );

    return resultado[0];
}

// Atualizar endereço
async function atualizar(enderecoId, usuarioId, dados) {
    const {
        cep,
        rua,
        numero,
        complemento,
        bairro,
        cidade,
        uf
    } = dados;

    const [resultado] = await conexao.execute(
        `UPDATE enderecos
         SET
            cep = ?,
            rua = ?,
            numero = ?,
            complemento = ?,
            bairro = ?,
            cidade = ?,
            uf = ?
         WHERE id = ? AND usuario_id = ? AND ativo = 1`,
        [
            cep,
            rua,
            numero,
            complemento,
            bairro,
            cidade,
            uf,
            enderecoId,
            usuarioId
        ]
    );

    return resultado.affectedRows;
}

// Desativar endereço
async function desativar(enderecoId, usuarioId) {
    const [resultado] = await conexao.execute(
        `UPDATE enderecos
         SET ativo = 0
         WHERE id = ? AND usuario_id = ? AND ativo = 1`,
        [enderecoId, usuarioId]
    );

    return resultado.affectedRows;
}

module.exports = {
    cadastrar,
    listarPorUsuario,
    buscarPorIdDoUsuario,
    atualizar,
    desativar
};
