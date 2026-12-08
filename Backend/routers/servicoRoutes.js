const express = require('express');
const router = express.Router();

const servicoController = require('../controllers/servicoController.js');

const { autenticar } = require('../Middleware/autenticar.js');
const { autorizarTipo } = require('../Middleware/autorizarTipo.js');

router.post(
    '/',
    autenticar,
    autorizarTipo(['colaborador']),
    servicoController.cadastrar
);

router.get(
    '/meus',
    autenticar,
    autorizarTipo(['colaborador']),
    servicoController.listarMeus
);

router.get(
    '/meus/:id',
    autenticar,
    autorizarTipo(['colaborador']),
    servicoController.buscarMeu
);

router.put(
    '/:id',
    autenticar,
    autorizarTipo(['colaborador']),
    servicoController.atualizarMeu
);

router.patch(
    '/:id/desativar',
    autenticar,
    autorizarTipo(['colaborador']),
    servicoController.desativarMeu
);

router.get(
    '/',
    servicoController.listarDisponiveis
);

router.get(
    '/:id',
    servicoController.buscarDisponivel
);

module.exports = router;
