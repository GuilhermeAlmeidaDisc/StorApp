const express = require('express');
const router = express.Router();

const favoritoController = require('../controllers/favoritoController.js');

const { autenticar } = require('../Middleware/autenticar.js');
const { autorizarTipo } = require('../Middleware/autorizarTipo.js');

// Cadastrar favorito (somente clientes autenticados)
router.post(
    '/:colaboradorId',
    autenticar,
    autorizarTipo(['cliente']),
    favoritoController.adicionarFavorito
);

// Listar favoritos de um cliente (somente clientes autenticados)
router.get(
    '/',
    autenticar,
    autorizarTipo(['cliente']),
    favoritoController.listarFavoritos
);

router.delete(
    '/:colaboradorId',
    autenticar,
    autorizarTipo(['cliente']),
    favoritoController.removerFavorito
);

module.exports = router;
