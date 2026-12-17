const express = require("express");
const router = express.Router();

const usuarioController = require("../controllers/usuarioController.js");

const recuperacaoSenhaController = require('../controllers/recuperacaoSenhaController.js');

const { autenticar } = require("../Middleware/autenticar.js");

const { limitarLogin } = require("../Middleware/limitarLogin.js");

const { limitarRecuperacao } = require("../Middleware/limitarRecuperacao.js");

router.post("/cadastro", usuarioController.cadastrarUsuario);

router.post("/login", limitarLogin, usuarioController.login);

router.get("/perfil", autenticar, usuarioController.buscarPerfil);

router.put("/perfil", autenticar, usuarioController.atualizarPerfil);

router.put("/alterar-senha", autenticar, usuarioController.alterarSenha);

router.post("/recuperar-senha", limitarRecuperacao, recuperacaoSenhaController.solicitarRecuperacao);

router.post("/redefinir-senha", limitarRecuperacao, recuperacaoSenhaController.redefinirSenha);

router.post("/login-cliente", limitarLogin, usuarioController.loginCliente
);
module.exports = router;