
const categoriaModel = require('../Model/categoriaModel.js');

// Validar ID
function validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error('ID da categoria inválido.');
    }
}

// Gerar slug automaticamente a partir do nome
function gerarSlug(nome) {
    return nome
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// Validar e normalizar os dados
function validarDados(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new Error('Dados da categoria inválidos.');
    }

    const { nome, slug, icone } = dados;

    if (typeof nome !== 'string' || !nome.trim()) {
        throw new Error('O nome da categoria é obrigatório.');
    }

    const nomeNormalizado = nome.trim();

    const slugNormalizado = slug === undefined || slug === null || slug === ''
        ? gerarSlug(nomeNormalizado)
        : typeof slug === 'string'
            ? gerarSlug(slug)
            : null;

    if (!slugNormalizado) {
        throw new Error('O slug da categoria é inválido.');
    }

    if (
        icone !== undefined &&
        icone !== null &&
        typeof icone !== 'string'
    ) {
        throw new Error('O ícone deve ser um texto.');
    }

    return {
        nome: nomeNormalizado,
        slug: slugNormalizado,
        icone: icone?.trim() || null
    };
}

// Cadastrar categoria
async function cadastrarCategoria(dados) {
    const dadosValidados = validarDados(dados);

    const categoriaExistente = await categoriaModel.buscarPorSlug(
        dadosValidados.slug
    );

    if (categoriaExistente) {
        throw new Error('Já existe uma categoria com esse slug.');
    }

    const id = await categoriaModel.cadastrar(dadosValidados);

    return await categoriaModel.buscarPorId(id);
}

// Listar todas as categorias
async function listarCategorias() {
    return await categoriaModel.listarTodas();
}

// Buscar categoria pelo ID
async function buscarCategoria(id) {
    validarId(id);

    const categoria = await categoriaModel.buscarPorId(id);

    if (!categoria) {
        throw new Error('Categoria não encontrada.');
    }

    return categoria;
}

// Atualizar categoria
async function atualizarCategoria(id, dados) {
    validarId(id);

    const categoriaExistente = await categoriaModel.buscarPorId(id);

    if (!categoriaExistente) {
        throw new Error('Categoria não encontrada.');
    }

    const dadosValidados = validarDados(dados);

    const categoriaComMesmoSlug = await categoriaModel.buscarPorSlug(
        dadosValidados.slug
    );

    if (categoriaComMesmoSlug && categoriaComMesmoSlug.id !== id) {
        throw new Error('Já existe uma categoria com esse slug.');
    }

    await categoriaModel.atualizar(id, dadosValidados);

    return await categoriaModel.buscarPorId(id);
}

// Excluir categoria
async function excluirCategoria(id) {
    validarId(id);

    const categoria = await categoriaModel.buscarPorId(id);

    if (!categoria) {
        throw new Error('Categoria não encontrada.');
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
