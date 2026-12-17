
const express = require('express');
const router = express.Router();

const mensagemController = require('../controllers/mensagemController.js');

const {
    autenticar
} = require('../Middleware/autenticar.js');

router.use(autenticar);

// Listar conversas do usuário autenticado
router.get('/', mensagemController.listarConversas);

// Criar ou recuperar conversa de um pedido
router.post('/pedido/:pedidoId', mensagemController.criarOuBuscarConversa);

// Enviar mensagem
router.post('/enviar', mensagemController.enviarMensagem);

// Listar mensagens de uma conversa
router.get('/:conversaId/mensagens', mensagemController.listarMensagens);

// Marcar mensagens recebidas como lidas
router.patch('/:conversaId/lidas', mensagemController.marcarMensagensComoLidas);

module.exports = router;
