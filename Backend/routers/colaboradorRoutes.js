
const express = require('express');
const router = express.Router();

const colaboradorController = require('../controllers/colaboradorController.js');

const { autenticar } = require('../Middleware/autenticar.js');
const { autorizarTipo } = require('../Middleware/autorizarTipo.js');

// Consultar o próprio perfil profissional
router.get('/perfil', autenticar, autorizarTipo(['colaborador']), colaboradorController.buscarMeuPerfil);

router.put('/perfil', autenticar, autorizarTipo(['colaborador']), colaboradorController.atualizarMeuPerfil);

// Perfil público consultado pelos clientes.
router.get('/:id', colaboradorController.buscarPerfilPublico);

module.exports = router;
