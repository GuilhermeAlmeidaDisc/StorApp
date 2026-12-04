
const categoriaServices = require('../services/categoriaServices.js');

// Tratar erros
function tratarErro(res, erro, contexto) {
    const errosValidacao = [
        'ID da categoria inválido.',
        'Dados da categoria inválidos.',
        'O nome da categoria é obrigatório.',
        'O slug da categoria é inválido.',
        'O ícone deve ser um texto.'
    ];

    if (errosValidacao.includes(erro.message)) {
        return res.status(400).json({
            mensagem: erro.message
        });
    }

    if (erro.message === 'Categoria não encontrada.') {
        return res.status(404).json({
            mensagem: erro.message
        });
    }

    if (erro.message === 'Já existe uma categoria com esse slug.') {
        return res.status(409).json({
            mensagem: erro.message
        });
    }

    // Categoria ainda está sendo utilizada por serviços
    if (
        erro.code === 'ER_ROW_IS_REFERENCED_2' ||
        erro.code === 'ER_ROW_IS_REFERENCED'
    ) {
        return res.status(409).json({
            mensagem: 'Não é possível excluir esta categoria porque existem serviços associados a ela.'
        });
    }

    console.error(`ERRO AO ${contexto}:`, erro);

    return res.status(500).json({
        mensagem: 'Erro interno ao processar a solicitação de categoria.'
    });
}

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
        return tratarErro(res, erro, 'CADASTRAR CATEGORIA');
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
        return tratarErro(res, erro, 'LISTAR CATEGORIAS');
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
        return tratarErro(res, erro, 'BUSCAR CATEGORIA');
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
        return tratarErro(res, erro, 'ATUALIZAR CATEGORIA');
    }
}

// Excluir categoria
async function excluir(req, res) {
    try {
        const id = Number(req.params.id);

        const resultado = await categoriaServices.excluirCategoria(id);

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(res, erro, 'EXCLUIR CATEGORIA');
    }
}

module.exports = {
    cadastrar,
    listar,
    buscarPorId,
    atualizar,
    excluir
};
