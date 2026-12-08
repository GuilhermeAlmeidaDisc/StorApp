const { conexao } = require('../connection/db.js');

async function listarPorColaborador(colaborador_id) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM disponibilidades
         WHERE colaborador_id = ?
         ORDER BY dia_semana`,
        [colaborador_id]
    );

    return resultado;
}

async function atualizarDisponibilidade(colaborador_id, dias, conexaoTransacao) {
    const db = conexaoTransacao || conexao;

    await db.execute(
        `DELETE FROM disponibilidades
         WHERE colaborador_id = ?`,
        [colaborador_id]
    );

    if (!dias || dias.length === 0) {
        return true;
    }

    const valores = dias.map(dia => [
        colaborador_id,
        dia
    ]);

    const [resultado] = await db.query(
        `INSERT INTO disponibilidades
         (colaborador_id, dia_semana)
         VALUES ?`,
        [valores]
    );
    return resultado.affectedRows > 0;
}

async function buscarPorColaboradorEDia(colaborador_id, dia_semana) {
    const [resultado] = await conexao.execute(
        `SELECT *
         FROM disponibilidades
         WHERE colaborador_id = ? AND dia_semana = ?`,
        [colaborador_id, dia_semana]
    );

    return resultado[0] || null;
}

module.exports = {
    listarPorColaborador,
    atualizarDisponibilidade,
    buscarPorColaboradorEDia
};