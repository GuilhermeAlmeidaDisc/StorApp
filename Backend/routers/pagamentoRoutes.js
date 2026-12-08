const pagamentoWebhookController = require('../Controller/pagamentoWebhookController.js');

const { validarWebhook } = require('../Middleware/validarWebHook.js');

router.post(
    '/webhook',
    validarWebhook,
    pagamentoWebhookController.receberNotificacao
);