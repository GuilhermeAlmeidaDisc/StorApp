const { conexao } = require('../connection/db.js');

// Cadastrar endereço
async function cadastrar(dados, conexaoTransacao) {
    const conn = conexaoTransacao || conexao;
    const {
        usuario_id,
        cep,
        rua,
        numero,
        complemento,
        bairro,
        cidade,
        uf,
        latitude,
        longitude
    } = dados;

    const [resultado] = await conn.execute(
        `INSERT INTO enderecos (
            usuario_id,
            cep,
            rua,
            numero,
            complemento,
            bairro,
            cidade,
            uf,
            latitude,
            longitude
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            usuario_id,
            cep,
            rua,
            numero,
            complemento || null,
            bairro || null,
            cidade,
            uf,
            latitude ?? null,
            longitude ?? null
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
            latitude,
            longitude,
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
            latitude,
            longitude,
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
        uf,
        latitude,
        longitude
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
            uf = ?,
            latitude = ?,
            longitude = ?
         WHERE id = ? AND usuario_id = ? AND ativo = 1`,
        [
            cep,
            rua,
            numero,
            complemento ?? null,
            bairro ?? null,
            cidade,
            uf,
            latitude ?? null,
            longitude ?? null,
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

async function verificarEndereco(usuarioId, conexaoTransacao){
    const conn = conexaoTransacao || conexao;

    const [resultado] = await conn.execute(
        `SELECT id, usuario_id
         FROM enderecos
         WHERE usuario_id = ? AND ativo = 1
         LIMIT 1;`,
        [usuarioId]
    );

    return resultado[0];
}

async function buscarColaboradoresProximos(latitude, longitude, raioKm){
    const [resultado] = await conexao.query(
        'CALL sp_buscar_colaboradores_proximos(?, ?, ?)',
        [latitude, longitude, raioKm]
    );

    return resultado[0];
}

module.exports = {
    cadastrar,
    listarPorUsuario,
    buscarPorIdDoUsuario,
    atualizar,
    desativar,
    verificarEndereco,
    buscarColaboradoresProximos
};