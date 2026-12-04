
const servicoServices = require('../services/servicoServices.js');

// Tratar erros conhecidos
function tratarErro(res, erro, contexto) {
    const errosValidacao = [
        'ID inválido.',
        'ID do usuário inválido.',
        'ID do serviço inválido.',
        'Categoria inválida.',
        'O título do serviço é obrigatório.',
        'O título deve ter no máximo 150 caracteres.',
        'A descrição deve ser um texto.',
        'Tipo de preço inválido.',
        'Informe um preço válido e não negativo.',
        'O termo de pesquisa deve ser um texto.',
        'O limite deve estar entre 1 e 100.',
        'O deslocamento é inválido.'
    ];

    if (errosValidacao.includes(erro.message)) {
        return res.status(400).json({
            mensagem: erro.message
        });
    }

    if (erro.message === 'Perfil de colaborador não encontrado.') {
        return res.status(403).json({
            mensagem: erro.message
        });
    }

    if (erro.message === 'Serviço não encontrado.') {
        return res.status(404).json({
            mensagem: erro.message
        });
    }

    if (erro.message === 'Este serviço já está desativado.') {
        return res.status(409).json({
            mensagem: erro.message
        });
    }

    // Categoria inexistente no banco de dados
    if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({
            mensagem: 'A categoria informada não existe.'
        });
    }

    console.error(`ERRO AO ${contexto}:`, erro);

    return res.status(500).json({
        mensagem: 'Erro interno ao processar a solicitação do serviço.'
    });
}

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
        return tratarErro(res, erro, 'CADASTRAR SERVIÇO');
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
        return tratarErro(res, erro, 'LISTAR SERVIÇOS DO COLABORADOR');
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
        return tratarErro(res, erro, 'BUSCAR SERVIÇO');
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
        return tratarErro(res, erro, 'ATUALIZAR SERVIÇO');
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
        return tratarErro(res, erro, 'DESATIVAR SERVIÇO');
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
        return tratarErro(res, erro, 'LISTAR SERVIÇOS DISPONÍVEIS');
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
        return tratarErro(res, erro, 'BUSCAR SERVIÇO DISPONÍVEL');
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
