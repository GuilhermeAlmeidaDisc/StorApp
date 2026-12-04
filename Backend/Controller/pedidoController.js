
const pedidoServices = require('../services/pedidoServices.js');

function responderErro(res, erro, contexto) {
    const errosValidacao = [
        'ID do cliente inválido.',
        'ID do usuário inválido.',
        'ID do serviço inválido.',
        'ID do endereço inválido.',
        'ID do colaborador inválido.',
        'ID do pedido inválido.',
        'A data agendada é obrigatória.',
        'A data agendada é inválida.',
        'A data agendada deve ser futura.',
        'As observações devem ser um texto.',
        'Os dados do pedido são inválidos.',
        'O preço do serviço é inválido.',
        'O valor informado deve ser maior que zero.',
        'Informe o valor combinado para aceitar este pedido.'
    ];

    if (errosValidacao.includes(erro.message)) {
        return res.status(400).json({ mensagem: erro.message });
    }

    if (
        erro.message === 'Serviço não encontrado ou indisponível.' ||
        erro.message === 'Endereço não encontrado ou indisponível.' ||
        erro.message === 'Pedido não encontrado.' ||
        erro.message === 'Perfil de colaborador não encontrado.' ||
        erro.message === 'Serviço associado ao pedido não encontrado.'
    ) {
        return res.status(404).json({ mensagem: erro.message });
    }

    if (
        erro.message === 'Tipo de usuário não autorizado.' ||
        erro.message.startsWith('Não é possível realizar esta ação.') ||
        erro.message.startsWith('Somente pedidos pendentes ou aceitos')
    ) {
        return res.status(403).json({ mensagem: erro.message });
    }

    console.error(`${contexto}:`, erro);

    return res.status(500).json({
        mensagem: 'Erro interno ao processar a solicitação.'
    });
}

// ==========================================
// CRIAR PEDIDO
// ==========================================

async function criar(req, res) {
    try {
        const pedido = await pedidoServices.criarPedido(
            req.usuario.id,
            req.body
        );

        return res.status(201).json({
            mensagem: 'Pedido criado com sucesso.',
            pedido
        });

    } catch (erro) {
        return responderErro(res, erro, 'ERRO AO CRIAR PEDIDO');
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
        return responderErro(res, erro, 'ERRO AO LISTAR PEDIDOS DO CLIENTE');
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
        return responderErro(res, erro, 'ERRO AO BUSCAR PEDIDO DO CLIENTE');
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
        return responderErro(
            res,
            erro,
            'ERRO AO LISTAR PEDIDOS DO COLABORADOR'
        );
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
        return responderErro(
            res,
            erro,
            'ERRO AO BUSCAR PEDIDO DO COLABORADOR'
        );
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
        return responderErro(res, erro, 'ERRO AO BUSCAR HISTÓRICO');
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
            req.body
        );

        return res.status(200).json({
            mensagem: 'Pedido aceito com sucesso.',
            pedido
        });

    } catch (erro) {
        return responderErro(res, erro, 'ERRO AO ACEITAR PEDIDO');
    }
}

async function recusar(req, res) {
    try {
        const pedido = await pedidoServices.recusarPedido(
            req.usuario.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            mensagem: 'Pedido recusado com sucesso.',
            pedido
        });

    } catch (erro) {
        return responderErro(res, erro, 'ERRO AO RECUSAR PEDIDO');
    }
}

async function iniciar(req, res) {
    try {
        const pedido = await pedidoServices.iniciarPedido(
            req.usuario.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            mensagem: 'Serviço iniciado com sucesso.',
            pedido
        });

    } catch (erro) {
        return responderErro(res, erro, 'ERRO AO INICIAR PEDIDO');
    }
}

async function concluir(req, res) {
    try {
        const pedido = await pedidoServices.concluirPedido(
            req.usuario.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            mensagem: 'Pedido concluído com sucesso.',
            pedido
        });

    } catch (erro) {
        return responderErro(res, erro, 'ERRO AO CONCLUIR PEDIDO');
    }
}

async function cancelar(req, res) {
    try {
        const pedido = await pedidoServices.cancelarPedido(
            req.usuario.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            mensagem: 'Pedido cancelado com sucesso.',
            pedido
        });

    } catch (erro) {
        return responderErro(res, erro, 'ERRO AO CANCELAR PEDIDO');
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
