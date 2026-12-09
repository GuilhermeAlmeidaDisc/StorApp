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

    const conexaoTransacao = await conexao.getConnection();

    try {
        await conexaoTransacao.beginTransaction();

        // Verifica se a conta externa já pertence a outro colaborador.
        const [contasExternas] = await conexaoTransacao.execute(
            `SELECT colaborador_id
             FROM colaborador_contas_gateway
             WHERE provedor = ?
               AND id_conta_externa = ?
             LIMIT 1
             FOR UPDATE`,
            [provedor, id_conta_externa]
        );

        if (
            contasExternas.length > 0 &&
            Number(contasExternas[0].colaborador_id) !== Number(colaborador_id)
        ) {
            throw new Error(
                'Esta conta do Mercado Pago já está vinculada a outro colaborador.'
            );
        }

        // Atualiza a conta do colaborador, caso já exista.
        const [contasColaborador] = await conexaoTransacao.execute(
            `SELECT id
             FROM colaborador_contas_gateway
             WHERE colaborador_id = ?
             LIMIT 1
             FOR UPDATE`,
            [colaborador_id]
        );

        if (contasColaborador.length > 0) {
            await conexaoTransacao.execute(
                `UPDATE colaborador_contas_gateway
                 SET provedor = ?,
                     id_conta_externa = ?,
                     access_token = ?,
                     refresh_token = ?,
                     token_expira_em = ?,
                     conectado = 1,
                     atualizado_em = CURRENT_TIMESTAMP
                 WHERE colaborador_id = ?`,
                [
                    provedor,
                    id_conta_externa,
                    access_token,
                    refresh_token,
                    token_expira_em,
                    colaborador_id
                ]
            );
        } else {
            await conexaoTransacao.execute(
                `INSERT INTO colaborador_contas_gateway (
                    colaborador_id,
                    provedor,
                    id_conta_externa,
                    access_token,
                    refresh_token,
                    token_expira_em,
                    conectado
                 )
                 VALUES (?, ?, ?, ?, ?, ?, 1)`,
                [
                    colaborador_id,
                    provedor,
                    id_conta_externa,
                    access_token,
                    refresh_token,
                    token_expira_em
                ]
            );
        }

        await conexaoTransacao.commit();

        return {
            sucesso: true,
            colaborador_id
        };

    } catch (erro) {
        await conexaoTransacao.rollback();
        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

module.exports = {
    cadastrarGateway,
    buscarPorColaboradorId,
    buscarPorContaExterna,
    atualizarTokens,
    desconectar,
    salvarOuAtualizar
};