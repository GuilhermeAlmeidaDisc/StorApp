const express = require("express");
const router = express.Router();

const enderecoController = require("../controllers/enderecoController.js");

const { autenticar } = require("../Middleware/autenticar.js");
const { autorizarTipo } = require("../Middleware/autorizarTipo.js");

router.use(autenticar);
router.use(autorizarTipo(["cliente"]));

router.post("/", enderecoController.cadastrar);

router.get("/", enderecoController.listarMeus);

router.get("/:id", enderecoController.buscarMeu);

router.put("/:id", enderecoController.atualizarMeu);

router.patch("/:id/desativar", enderecoController.desativarMeu);

module.exports = router;
