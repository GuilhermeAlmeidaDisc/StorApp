const express = require("express");
const router = express.Router();

const categoriaController = require("../controllers/categoriaController.js");

const { autenticar } = require("../Middleware/autenticar.js");
const { autorizarTipo } = require("../Middleware/autorizarTipo.js");

router.get("/", categoriaController.listar);

router.get("/:id", categoriaController.buscarPorId);

router.post("/", autenticar, autorizarTipo(["admin"]), categoriaController.cadastrar,);

router.put("/:id", autenticar, autorizarTipo(["admin"]), categoriaController.atualizar,);

router.delete("/:id", autenticar, autorizarTipo(["admin"]), categoriaController.excluir,);

module.exports = router;
