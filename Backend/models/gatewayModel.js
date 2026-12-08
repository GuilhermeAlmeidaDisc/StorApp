const { conexao } = require('../connection/db.js');

async function cadastrarGateway(dados) {
    const {
        colaborador_id,
        provedor,
        id_conta_externa,
        access_token,
        refresh_token,
        token_expira_em
    } = dados;

    const [resultado] = await conexao.execute(
        `INSERT INTO colaborador_contas_gateway (
         colaborador_id,
         provedor,
         id_conta_externa,
         access_token,
         refresh_token,
         token_expira_em
     )
     VALUES (?, ?, ?, ?, ?, ?);`,
        [colaborador_id, provedor, id_conta_externa, access_token, refresh_token, token_expira_em]
    );

    return resultado;
}

async function buscarPorColaboradorId(colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM colaborador_contas_gateway
         WHERE colaborador_id = ?
         LIMIT 1;`,
        [colaboradorId]
    );

    return resultado;
}

async function buscarPorContaExterna(contaExternaId) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM colaborador_contas_gateway
         WHERE provedor = 'mercado_pago'
         AND id_conta_externa = ?
         LIMIT 1;`,
        [contaExternaId]
    );

    return resultado;
}

async function atualizarTokens(colaboradorId, dados){
    const { access_token, refresh_token, token_expira_em } = dados;

    const [resultado] = await conexao.execute(
        `UPDATE colaborador_contas_gateway
         SET access_token = ?,
             refresh_token = ?,
             token_expira_em = ?,
             atualizado_em = CURRENT_TIMESTAMP
         WHERE colaborador_id = ?`,
        [access_token, refresh_token, token_expira_em, colaboradorId]
    );

    return resultado;
}

async function desconectar(colaboradorId) {
    const [resultado] = await conexao.execute(
        `UPDATE colaborador_contas_gateway
         SET
             conectado = 0,
             access_token = null,
             refresh_token = null,
             atualizado_em = CURRENT_TIMESTAMP
         WHERE colaborador_id = ?;`,
        [colaboradorId]
    );

    return resultado;
}

async function salvarOuAtualizar(dados) {
    const {
        colaborador_id,
        provedor,
        id_conta_externa,
        access_token,
        refresh_token,
        token_expira_em
    } = dados;

    const [resultado] = await conexao.execute(
        `INSERT INTO colaborador_contas_gateway (
            colaborador_id,
            provedor,
            id_conta_externa,
            access_token,
            refresh_token,
            token_expira_em,
            conectado
        )
        VALUES (?, ?, ?, ?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE
            provedor = VALUES(provedor),
            id_conta_externa = VALUES(id_conta_externa),
            access_token = VALUES(access_token),
            refresh_token = VALUES(refresh_token),
            token_expira_em = VALUES(token_expira_em),
            conectado = 1,
            atualizado_em = CURRENT_TIMESTAMP;`,
        [
            colaborador_id,
            provedor,
            id_conta_externa,
            access_token,
            refresh_token,
            token_expira_em
        ]
    );

    return resultado;
}

module.exports = {
    cadastrarGateway,
    buscarPorColaboradorId,
    buscarPorContaExterna,
    atualizarTokens,
    desconectar,
    salvarOuAtualizar
};