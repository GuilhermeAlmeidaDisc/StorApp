
const pedidoServices = require('../services/pedidoServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

// ==========================================
// CRIAR PEDIDO
// ==========================================

async function criar(req, res) {
    try {
        const pedido = await pedidoServices.criarPedido(
            req.usuario.id,
            req.body || {}
        );

        return res.status(201).json({
            mensagem: 'Pedido criado com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// CONSULTAS DO CLIENTE
// ==========================================

async function listarMeusCliente(req, res) {
    try {
        const pedidos = await pedidoServices.listarMeusPedidosCliente(
            req.usuario.id
        );

        return res.status(200).json({
            mensagem: 'Pedidos encontrados com sucesso.',
            quantidade: pedidos.length,
            pedidos
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

async function buscarMeuCliente(req, res) {
    try {
        const pedido = await pedidoServices.buscarMeuPedidoCliente(
            req.usuario.id,
            req.params.id
        );

        return res.status(200).json({
            mensagem: 'Pedido encontrado com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// CONSULTAS DO COLABORADOR
// ==========================================

async function listarMeusColaborador(req, res) {
    try {
        const pedidos = await pedidoServices.listarMeusPedidosColaborador(
            req.usuario.id
        );

        return res.status(200).json({
            mensagem: 'Pedidos recebidos encontrados com sucesso.',
            quantidade: pedidos.length,
            pedidos
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

async function buscarMeuColaborador(req, res) {
    try {
        const pedido = await pedidoServices.buscarMeuPedidoColaborador(
            req.usuario.id,
            req.params.id
        );

        return res.status(200).json({
            mensagem: 'Pedido encontrado com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// HISTÓRICO
// ==========================================

async function listarHistorico(req, res) {
    try {
        const historico = await pedidoServices.listarHistoricoPedido(
            req.usuario.id,
            req.params.id,
            req.usuario.tipo
        );

        return res.status(200).json({
            mensagem: 'Histórico do pedido encontrado com sucesso.',
            quantidade: historico.length,
            historico
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// AÇÕES DE STATUS
// ==========================================

async function aceitar(req, res) {
    try {
        const pedido = await pedidoServices.aceitarPedido(
            req.usuario.id,
            req.params.id,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Pedido aceito com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

async function recusar(req, res) {
    try {
        const pedido = await pedidoServices.recusarPedido(
            req.usuario.id,
            req.params.id,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Pedido recusado com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

async function iniciar(req, res) {
    try {
        const pedido = await pedidoServices.iniciarPedido(
            req.usuario.id,
            req.params.id,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Serviço iniciado com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

async function concluir(req, res) {
    try {
        const pedido = await pedidoServices.concluirPedido(
            req.usuario.id,
            req.params.id,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Pedido concluído com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

async function cancelar(req, res) {
    try {
        const pedido = await pedidoServices.cancelarPedido(
            req.usuario.id,
            req.params.id,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Pedido cancelado com sucesso.',
            pedido
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

module.exports = {
    criar,
    listarMeusCliente,
    buscarMeuCliente,
    listarMeusColaborador,
    buscarMeuColaborador,
    listarHistorico,
    aceitar,
    recusar,
    iniciar,
    concluir,
    cancelar
};
