
const enderecoServices = require('../services/enderecoServices.js');

// Tratar erros
function tratarErro(res, erro, contexto) {
    const errosValidacao = [
        'ID inválido.',
        'ID do usuário inválido.',
        'ID do endereço inválido.',
        'Dados do endereço inválidos.',
        'O CEP é obrigatório.',
        'Informe um CEP válido com 8 dígitos.',
        'A rua é obrigatória.',
        'A rua deve ter no máximo 150 caracteres.',
        'O número do endereço é obrigatório.',
        'Informe um número válido com até 10 caracteres.',
        'O complemento deve ser um texto.',
        'O complemento deve ter no máximo 80 caracteres.',
        'O bairro deve ser um texto.',
        'O bairro deve ter no máximo 80 caracteres.',
        'A cidade é obrigatória.',
        'A cidade deve ter no máximo 80 caracteres.',
        'Informe uma UF válida com 2 letras.'
    ];

    if (errosValidacao.includes(erro.message)) {
        return res.status(400).json({
            mensagem: erro.message
        });
    }

    if (erro.message === 'Endereço não encontrado.') {
        return res.status(404).json({
            mensagem: erro.message
        });
    }

    console.error(`ERRO AO ${contexto}:`, erro);

    return res.status(500).json({
        mensagem: 'Erro interno ao processar a solicitação de endereço.'
    });
}

// Cadastrar endereço
async function cadastrar(req, res) {
    try {
        const usuarioId = req.usuario.id;

        const endereco = await enderecoServices.cadastrarEndereco(
            usuarioId,
            req.body || {}
        );

        return res.status(201).json({
            mensagem: 'Endereço cadastrado com sucesso.',
            endereco
        });

    } catch (erro) {
        return tratarErro(res, erro, 'CADASTRAR ENDEREÇO');
    }
}

// Listar endereços do usuário
async function listarMeus(req, res) {
    try {
        const usuarioId = req.usuario.id;

        const enderecos = await enderecoServices.listarMeusEnderecos(
            usuarioId
        );

        return res.status(200).json({
            mensagem: 'Endereços encontrados com sucesso.',
            quantidade: enderecos.length,
            enderecos
        });

    } catch (erro) {
        return tratarErro(res, erro, 'LISTAR ENDEREÇOS');
    }
}

// Buscar endereço específico
async function buscarMeu(req, res) {
    try {
        const usuarioId = req.usuario.id;
        const enderecoId = Number(req.params.id);

        const endereco = await enderecoServices.buscarMeuEndereco(
            usuarioId,
            enderecoId
        );

        return res.status(200).json({
            mensagem: 'Endereço encontrado com sucesso.',
            endereco
        });

    } catch (erro) {
        return tratarErro(res, erro, 'BUSCAR ENDEREÇO');
    }
}

// Atualizar endereço
async function atualizarMeu(req, res) {
    try {
        const usuarioId = req.usuario.id;
        const enderecoId = Number(req.params.id);

        const endereco = await enderecoServices.atualizarMeuEndereco(
            usuarioId,
            enderecoId,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Endereço atualizado com sucesso.',
            endereco
        });

    } catch (erro) {
        return tratarErro(res, erro, 'ATUALIZAR ENDEREÇO');
    }
}

// Desativar endereço
async function desativarMeu(req, res) {
    try {
        const usuarioId = req.usuario.id;
        const enderecoId = Number(req.params.id);

        const resultado = await enderecoServices.desativarMeuEndereco(
            usuarioId,
            enderecoId
        );

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(res, erro, 'DESATIVAR ENDEREÇO');
    }
}

module.exports = {
    cadastrar,
    listarMeus,
    buscarMeu,
    atualizarMeu,
    desativarMeu
};
