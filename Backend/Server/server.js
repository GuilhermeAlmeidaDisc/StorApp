const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const express = require("express");
const cors = require("cors");

const storRoutes = require("../routers/usuarioRoutes.js");
const colaboradorRoutes = require('../routers/colaboradorRoutes.js');
const servicoRoutes = require('../routers/servicoRoutes.js');
const categoriaRoutes = require('../routers/categoriaRoutes.js');
const enderecoRoutes = require('../routers/enderecoRoutes.js');
const pedidoRoutes = require('../routers/pedidoRoutes.js');
const avaliacaoRoutes = require('../routers/avaliacaoRoutes.js');
const disponibilidadeRoutes = require('../routers/disponibilidadeRoutes.js');
const favoritoRoutes = require('../routers/favoritoRoutes.js');
const gatewayRoutes = require('../routers/gatewayRoutes.js');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/usuarios", storRoutes);
app.use('/colaboradores', colaboradorRoutes);
app.use('/servicos', servicoRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/enderecos', enderecoRoutes);
app.use('/pedidos', pedidoRoutes);
app.use('/avaliacoes', avaliacaoRoutes);
app.use('/disponibilidade', disponibilidadeRoutes);
app.use('/favoritos', favoritoRoutes);
app.use('/gateway', gatewayRoutes);

app.use((erro, req, res, next) => {
    console.error('ERRO INTERNO:', erro);

    if (res.headersSent) {
        return next(erro);
    }

    return res.status(500).json({
        mensagem: 'Erro interno no servidor.'
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});