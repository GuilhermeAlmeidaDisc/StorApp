
const express = require('express');
const router = express.Router();

const notificacaoController = require('../controllers/notificacaoController.js');

const {
    autenticar
} = require('../Middleware/autenticar.js');

router.use(autenticar);

// Listar notificações
router.get('/', notificacaoController.listar);

// Contar notificações não lidas
router.get('/nao-lidas', notificacaoController.contarNaoLidas);

// Marcar todas as notificações como lidas
router.patch('/marcar-todas-lidas', notificacaoController.marcarTodasComoLidas);

// Marcar uma notificação como lida
router.patch('/:id/lida', notificacaoController.marcarComoLida);

// Excluir uma notificação
router.delete('/:id', notificacaoController.excluir);

module.exports = router;
