const express = require('express');
const router = express.Router();

const avaliacaoController = require('../controllers/avaliacaoController.js');

const { autenticar } = require('../Middleware/autenticar.js');
const { autorizarTipo } = require('../Middleware/autorizarTipo.js');

// Cadastrar avaliação (somente clientes autenticados)
router.post(
    '/',
    autenticar,
    autorizarTipo(['cliente']),
    avaliacaoController.cadastrarAvaliacao
);

// Listar avaliações de um colaborador (público)
router.get(
    '/colaborador/:id',
    avaliacaoController.listarAvaliacoes
);

module.exports = router;
