
const servicoServices = require('../services/servicoServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

// Cadastrar serviço
async function cadastrar(req, res) {
    try {
        const usuarioId = req.usuario.id;

        const servico = await servicoServices.cadastrarServico(
            usuarioId,
            req.body || {}
        );

        return res.status(201).json({
            mensagem: 'Serviço cadastrado com sucesso.',
            servico
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Listar serviços do próprio colaborador
async function listarMeus(req, res) {
    try {
        const usuarioId = req.usuario.id;

        const servicos = await servicoServices.listarMeusServicos(
            usuarioId
        );

        return res.status(200).json({
            mensagem: 'Serviços encontrados com sucesso.',
            quantidade: servicos.length,
            servicos
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Consultar um serviço próprio
async function buscarMeu(req, res) {
    try {
        const usuarioId = req.usuario.id;
        const servicoId = Number(req.params.id);

        const servico = await servicoServices.buscarMeuServico(
            usuarioId,
            servicoId
        );

        return res.status(200).json({
            mensagem: 'Serviço encontrado com sucesso.',
            servico
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Atualizar um serviço próprio
async function atualizarMeu(req, res) {
    try {
        const usuarioId = req.usuario.id;
        const servicoId = Number(req.params.id);

        const servico = await servicoServices.atualizarMeuServico(
            usuarioId,
            servicoId,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Serviço atualizado com sucesso.',
            servico
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Desativar um serviço próprio
async function desativarMeu(req, res) {
    try {
        const usuarioId = req.usuario.id;
        const servicoId = Number(req.params.id);

        const resultado = await servicoServices.desativarMeuServico(
            usuarioId,
            servicoId
        );

        return res.status(200).json(resultado);

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Listar serviços disponíveis publicamente
async function listarDisponiveis(req, res) {
    try {
        const filtros = {
            categoriaId: req.query.categoria_id,
            termo: req.query.termo,
            limite: req.query.limite,
            offset: req.query.offset
        };

        const servicos = await servicoServices.listarServicosDisponiveis(
            filtros
        );

        return res.status(200).json({
            mensagem: 'Serviços disponíveis encontrados.',
            quantidade: servicos.length,
            servicos
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// Consultar um serviço disponível publicamente
async function buscarDisponivel(req, res) {
    try {
        const servicoId = Number(req.params.id);

        const servico = await servicoServices.buscarServicoDisponivel(
            servicoId
        );

        return res.status(200).json({
            mensagem: 'Serviço encontrado com sucesso.',
            servico
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    cadastrar,
    listarMeus,
    buscarMeu,
    atualizarMeu,
    desativarMeu,
    listarDisponiveis,
    buscarDisponivel
};
