const { conexao } = require('../connection/db.js');

async function cadastrar(dados) {
    const {
        colaborador_id,
        categoria_id,
        titulo,
        descricao,
        tipo_preco,
        preco
    } = dados;

    const [resultado] = await conexao.execute(
        `INSERT INTO servicos
        (
            colaborador_id,
            categoria_id,
            titulo,
            descricao,
            tipo_preco,
            preco
        )
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            colaborador_id,
            categoria_id,
            titulo,
            descricao || null,
            tipo_preco,
            preco ?? null
        ]
    );

    return resultado.insertId;
}

async function listarPorColaborador(colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT
            s.id,
            s.colaborador_id,
            s.categoria_id,
            c.nome AS categoria,
            s.titulo,
            s.descricao,
            s.tipo_preco,
            s.preco,
            s.ativo,
            s.criado_em,
            s.atualizado_em
         FROM servicos s
         INNER JOIN categorias c ON c.id = s.categoria_id
         WHERE s.colaborador_id = ?
         ORDER BY s.criado_em DESC`,
        [colaboradorId]
    );

    return resultado;
}

async function buscarPorIdDoColaborador(servicoId, colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT
            s.id,
            s.colaborador_id,
            s.categoria_id,
            c.nome AS categoria,
            s.titulo,
            s.descricao,
            s.tipo_preco,
            s.preco,
            s.ativo,
            s.criado_em,
            s.atualizado_em
         FROM servicos s
         INNER JOIN categorias c ON c.id = s.categoria_id
         WHERE s.id = ?
         AND s.colaborador_id = ?`,
        [servicoId, colaboradorId]
    );

    return resultado[0];
}

async function atualizar(servicoId, colaboradorId, dados) {
    const {
        categoria_id,
        titulo,
        descricao,
        tipo_preco,
        preco
    } = dados;

    const [resultado] = await conexao.execute(
        `UPDATE servicos
         SET categoria_id = ?,
             titulo = ?,
             descricao = ?,
             tipo_preco = ?,
             preco = ?
         WHERE id = ?
         AND colaborador_id = ?`,
        [
            categoria_id,
            titulo,
            descricao,
            tipo_preco,
            preco,
            servicoId,
            colaboradorId
        ]
    );

    return resultado.affectedRows;
}

async function desativar(servicoId, colaboradorId) {
    const [resultado] = await conexao.execute(
        `UPDATE servicos
         SET ativo = 0
         WHERE id = ?
         AND colaborador_id = ?
         AND ativo = 1`,
        [servicoId, colaboradorId]
    );

    return resultado.affectedRows;
}

async function listarAtivos(filtros = {}) {
    const {
        categoriaId,
        termo,
        limite = 20,
        offset = 0
    } = filtros;

    let sql = `
        SELECT
            s.id,
            s.colaborador_id,
            s.categoria_id,
            cat.nome AS categoria,
            s.titulo,
            s.descricao,
            s.tipo_preco,
            s.preco,
            col.media_avaliacao,
            col.cidade,
            col.uf,
            u.nome AS nome_colaborador
        FROM servicos s
        INNER JOIN categorias cat
            ON cat.id = s.categoria_id
        INNER JOIN colaboradores col
            ON col.id = s.colaborador_id
        INNER JOIN usuarios u
            ON u.id = col.usuario_id
        WHERE s.ativo = 1
        AND u.ativo = 1
    `;

    const parametros = [];

    if (categoriaId) {
        sql += ' AND s.categoria_id = ?';
        parametros.push(categoriaId);
    }

    if (termo) {
        sql += ' AND (s.titulo LIKE ? OR s.descricao LIKE ?)';
        parametros.push(`%${termo}%`, `%${termo}%`);
    }

    sql += `
        ORDER BY col.media_avaliacao DESC, s.criado_em DESC
        LIMIT ? OFFSET ?
    `;

    parametros.push(limite, offset);

    const [resultado] = await conexao.execute(sql, parametros);

    return resultado;
}

async function listarAtivosPorColaborador(colaboradorId) {
    const [resultado] = await conexao.execute(
        `SELECT s.id, s.categoria_id, c.nome AS categoria, s.titulo,
                s.descricao, s.tipo_preco, s.preco, s.criado_em
         FROM servicos s
         INNER JOIN categorias c ON c.id = s.categoria_id
         WHERE s.colaborador_id = ? AND s.ativo = 1
         ORDER BY s.criado_em DESC`,
        [colaboradorId]
    );
    return resultado;
}

async function buscarAtivoPorId(servicoId) {
    const [resultado] = await conexao.execute(
        `SELECT
            s.id,
            s.colaborador_id,
            s.categoria_id,
            cat.nome AS categoria,
            s.titulo,
            s.descricao,
            s.tipo_preco,
            s.preco,
            col.media_avaliacao,
            col.cidade,
            col.uf,
            u.nome AS nome_colaborador
         FROM servicos s
         INNER JOIN categorias cat
            ON cat.id = s.categoria_id
         INNER JOIN colaboradores col
            ON col.id = s.colaborador_id
         INNER JOIN usuarios u
            ON u.id = col.usuario_id
         WHERE s.id = ?
         AND s.ativo = 1
         AND u.ativo = 1`,
        [servicoId]
    );

    return resultado[0];
}

module.exports = {
    cadastrar,
    listarPorColaborador,
    buscarPorIdDoColaborador,
    atualizar,
    desativar,
    listarAtivos,
    listarAtivosPorColaborador,
    buscarAtivoPorId
};
