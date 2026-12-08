
const categoriaServices = require('../services/categoriaServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

// Cadastrar categoria
async function cadastrar(req, res) {
    try {
        const categoria = await categoriaServices.cadastrarCategoria(
            req.body || {}
        );

        return res.status(201).json({
            mensagem: 'Categoria cadastrada com sucesso.',
            categoria
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Listar todas as categorias
async function listar(req, res) {
    try {
        const categorias = await categoriaServices.listarCategorias();

        return res.status(200).json({
            mensagem: 'Categorias encontradas com sucesso.',
            quantidade: categorias.length,
            categorias
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Buscar categoria pelo ID
async function buscarPorId(req, res) {
    try {
        const id = Number(req.params.id);

        const categoria = await categoriaServices.buscarCategoria(id);

        return res.status(200).json({
            mensagem: 'Categoria encontrada com sucesso.',
            categoria
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Atualizar categoria
async function atualizar(req, res) {
    try {
        const id = Number(req.params.id);

        const categoria = await categoriaServices.atualizarCategoria(
            id,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Categoria atualizada com sucesso.',
            categoria
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Excluir categoria
async function excluir(req, res) {
    try {
        const id = Number(req.params.id);

        const resultado = await categoriaServices.excluirCategoria(id);

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    cadastrar,
    listar,
    buscarPorId,
    atualizar,
    excluir
};
