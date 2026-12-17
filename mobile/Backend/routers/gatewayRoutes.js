const express = require('express');
const router = express.Router();

const gatewayController = require('../controllers/gatewayController.js');

const { autenticar } = require('../Middleware/autenticar.js');
const { autorizarTipo } = require('../Middleware/autorizarTipo.js');

// Iniciar conexão com Mercado Pago
router.get(
    '/conectar',
    autenticar,
    autorizarTipo(['colaborador']),
    gatewayController.iniciarConexao
);

// Callback do Mercado Pago
// Não utiliza autenticar, pois é chamado pelo Mercado Pago
router.get(
    '/callback',
    gatewayController.callback
);

// Desconectar conta do Mercado Pago
router.delete(
    '/desconectar',
    autenticar,
    autorizarTipo(['colaborador']),
    gatewayController.desconectar
);

module.exports = router;
