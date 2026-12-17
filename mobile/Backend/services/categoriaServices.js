const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const categoriaModel = require('../models/categoriaModel.js');

function validarId(id, campo = 'ID') {
    if (id === undefined || id === null || String(id).trim() === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}

function gerarSlug(nome) {
    return nome
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function validarDados(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao('Dados da categoria inválidos.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const { nome, slug, icone } = dados;

    if (typeof nome !== 'string' || !nome.trim()) {
        throw new ErroAplicacao('O nome da categoria é obrigatório.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const nomeNormalizado = nome.trim();

    const slugNormalizado = slug === undefined || slug === null || slug === ''
        ? gerarSlug(nomeNormalizado)
        : typeof slug === 'string'
            ? gerarSlug(slug)
            : null;

    if (!slugNormalizado) {
        throw new ErroAplicacao('O slug da categoria é inválido.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (
        icone !== undefined &&
        icone !== null &&
        typeof icone !== 'string'
    ) {
    throw new ErroAplicacao('O ícone deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    return {
        nome: nomeNormalizado,
        slug: slugNormalizado,
        icone: icone?.trim() || null
    };
}

async function cadastrarCategoria(dados) {
    const dadosValidados = validarDados(dados);

    const categoriaExistente = await categoriaModel.buscarPorSlug(
        dadosValidados.slug
    );

    if (categoriaExistente) {
        throw new ErroAplicacao('Já existe uma categoria com esse slug.', CODIGOS_ERRO.CONFLITO);
    }

    const id = await categoriaModel.cadastrar(dadosValidados);

    return await categoriaModel.buscarPorId(id);
}

async function listarCategorias() {
    return await categoriaModel.listarTodas();
}

async function buscarCategoria(id) {
    validarId(id);

    const categoria = await categoriaModel.buscarPorId(id);

    if (!categoria) {
        throw new ErroAplicacao('Categoria não encontrada.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    return categoria;
}

async function atualizarCategoria(id, dados) {
    validarId(id);

    const categoriaExistente = await categoriaModel.buscarPorId(id);

    if (!categoriaExistente) {
        throw new ErroAplicacao('Categoria não encontrada.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    const dadosValidados = validarDados(dados);

    const categoriaComMesmoSlug = await categoriaModel.buscarPorSlug(
        dadosValidados.slug
    );

    if ( categoriaComMesmoSlug && Number(categoriaComMesmoSlug.id) !== Number(id)) {
        throw new ErroAplicacao('Já existe uma categoria com esse slug.', CODIGOS_ERRO.CONFLITO);
    }

    await categoriaModel.atualizar(id, dadosValidados);

    return await categoriaModel.buscarPorId(id);
}

async function excluirCategoria(id) {
    validarId(id);

    const categoria = await categoriaModel.buscarPorId(id);

    if (!categoria) {
        throw new ErroAplicacao('Categoria não encontrada.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    await categoriaModel.excluir(id);

    return {
        id,
        mensagem: 'Categoria excluída com sucesso.'
    };
}

module.exports = {
    cadastrarCategoria,
    listarCategorias,
    buscarCategoria,
    atualizarCategoria,
    excluirCategoria
};
