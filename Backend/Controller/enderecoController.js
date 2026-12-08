
const enderecoServices = require('../services/enderecoServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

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
        return tratarErro(erro, res);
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
        return tratarErro(erro, res);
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
        return tratarErro(erro, res);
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
        return tratarErro(erro, res);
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
        return tratarErro(erro, res);
    }
}

module.exports = {
    cadastrar,
    listarMeus,
    buscarMeu,
    atualizarMeu,
    desativarMeu
};
