const express = require('express');
const router = express.Router();

const pagamentoWebhookController = require('../controllers/pagamentoWebhookController.js');
const pagamentoController = require('../controllers/pagamentoController.js');

const { validarWebhook } = require('../Middleware/validarWebHook.js');
const { autenticar } = require('../Middleware/autenticar.js');
const { autorizarTipo } = require('../Middleware/autorizarTipo.js');

router.post(
    '/webhook',
    validarWebhook,
    pagamentoWebhookController.receberNotificacao
);

router.post('/',
    autenticar,
    autorizarTipo(['cliente']),
    pagamentoController.criarPagamento
);

module.exports = router;