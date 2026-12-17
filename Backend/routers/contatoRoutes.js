const express = require('express');
const rateLimit = require('express-rate-limit');

const contatoController = require('../controllers/contatoController.js');

const router = express.Router();

// Limitar envios para evitar spam
const limitarEnviosContato = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    limit: 5,
    message: {
        erro: 'Muitas mensagens enviadas. Tente novamente mais tarde.'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Registrar mensagem de contato
router.post(
    '/',
    limitarEnviosContato,
    contatoController.registrarMensagem
);

module.exports = router;
