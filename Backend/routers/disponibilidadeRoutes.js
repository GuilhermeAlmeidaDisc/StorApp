const express = require('express');
const router = express.Router();

const disponibilidadeController = require('../controllers/disponibilidadeController.js');
const { autenticar } = require('../Middleware/autenticar.js');

router.get('/colaborador/:id', autenticar, disponibilidadeController.listarPorColaborador);

router.put('/minhas', autenticar, disponibilidadeController.atualizarDisponibilidade);

router.get('/colaborador/:id/:dia', autenticar, disponibilidadeController.buscarPorColaboradorEDia);

module.exports = router;
