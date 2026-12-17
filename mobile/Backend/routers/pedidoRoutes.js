
const express = require('express');
const router = express.Router();

const pedidoController = require('../controllers/pedidoController.js');

const { autenticar } = require('../Middleware/autenticar.js');
const { autorizarTipo } = require('../Middleware/autorizarTipo.js');

// Todas as rotas exigem autenticação
router.use(autenticar);

// ==========================================
// ROTAS DO CLIENTE
// ==========================================

// Criar pedido
router.post(
    '/',
    autorizarTipo(['cliente']),
    pedidoController.criar
);

// Listar meus pedidos
router.get(
    '/cliente',
    autorizarTipo(['cliente']),
    pedidoController.listarMeusCliente
);

// Buscar pedido específico
router.get(
    '/cliente/:id',
    autorizarTipo(['cliente']),
    pedidoController.buscarMeuCliente
);

// Cancelar pedido
router.patch(
    '/:id/cancelar',
    autorizarTipo(['cliente']),
    pedidoController.cancelar
);

// ==========================================
// ROTAS DO COLABORADOR
// ==========================================

// Listar pedidos recebidos
router.get(
    '/colaborador',
    autorizarTipo(['colaborador']),
    pedidoController.listarMeusColaborador
);

// Buscar pedido específico
router.get(
    '/colaborador/:id',
    autorizarTipo(['colaborador']),
    pedidoController.buscarMeuColaborador
);

// Aceitar pedido
router.patch(
    '/:id/aceitar',
    autorizarTipo(['colaborador']),
    pedidoController.aceitar
);

// Recusar pedido
router.patch(
    '/:id/recusar',
    autorizarTipo(['colaborador']),
    pedidoController.recusar
);

// Iniciar serviço
router.patch(
    '/:id/iniciar',
    autorizarTipo(['colaborador']),
    pedidoController.iniciar
);

// Concluir serviço
router.patch(
    '/:id/concluir',
    autorizarTipo(['colaborador']),
    pedidoController.concluir
);

// ==========================================
// HISTÓRICO
// ==========================================

// Cliente ou colaborador envolvidos no pedido
router.get(
    '/:id/historico',
    autorizarTipo(['cliente', 'colaborador']),
    pedidoController.listarHistorico
);

module.exports = router;
