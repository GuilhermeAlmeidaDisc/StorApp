
const path = require('path');
const http = require('http');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

// ======================================================
// IMPORTAÇÕES
// ======================================================

const express = require('express');
const cors = require('cors');

const { Server } = require('socket.io');

const { configurarChat } = require('./socket/chatSocket.js');

const {
    configurarNotificacaoSocket
} = require('./socket/notificacaoSocket.js');

const {
    autenticarSocket
} = require('../Middleware/autenticarSocket.js');

const {
    iniciarJobReconciliacao
} = require('./jobs/reconciliacaoPagamentos.js');

// Rotas
const storRoutes = require('../routers/usuarioRoutes.js');
const colaboradorRoutes = require('../routers/colaboradorRoutes.js');
const servicoRoutes = require('../routers/servicoRoutes.js');
const categoriaRoutes = require('../routers/categoriaRoutes.js');
const enderecoRoutes = require('../routers/enderecoRoutes.js');
const pedidoRoutes = require('../routers/pedidoRoutes.js');
const avaliacaoRoutes = require('../routers/avaliacaoRoutes.js');
const disponibilidadeRoutes = require('../routers/disponibilidadeRoutes.js');
const favoritoRoutes = require('../routers/favoritoRoutes.js');
const gatewayRoutes = require('../routers/gatewayRoutes.js');
const mensagemRoutes = require('../routers/mensagemRoutes.js');
const notificacaoRoutes = require('../routers/notificacaoRoutes.js');
const contatoRoutes = require('./routes/contatoRoutes.js');

// ======================================================
// CONFIGURAÇÃO DO EXPRESS
// ======================================================

const app = express();

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

// ======================================================
// CONFIGURAÇÃO DO SERVIDOR HTTP
// ======================================================

const servidor = http.createServer(app);

// ======================================================
// CONFIGURAÇÃO DO SOCKET.IO
// ======================================================

const io = new Server(servidor, {
    cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ['GET', 'POST', 'PATCH', 'DELETE']
    }
});

// Autenticar todas as conexões Socket.IO.
io.use(autenticarSocket);

// Configurar chat e notificações.
configurarChat(io);

configurarNotificacaoSocket(io);

// ======================================================
// ROTAS DA API
// ======================================================

app.use('/usuarios', storRoutes);
app.use('/colaboradores', colaboradorRoutes);
app.use('/servicos', servicoRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/enderecos', enderecoRoutes);
app.use('/pedidos', pedidoRoutes);
app.use('/avaliacoes', avaliacaoRoutes);
app.use('/disponibilidade', disponibilidadeRoutes);
app.use('/favoritos', favoritoRoutes);
app.use('/gateway', gatewayRoutes);
app.use('/mensagens', mensagemRoutes);
app.use('/notificacoes', notificacaoRoutes);
app.use('/contato', contatoRoutes);

// ======================================================
// ROTA NÃO ENCONTRADA
// ======================================================

app.use((req, res) => {
    return res.status(404).json({
        mensagem: 'Rota não encontrada.'
    });
});

// ======================================================
// TRATAMENTO GLOBAL DE ERROS
// ======================================================

app.use((erro, req, res, next) => {
    console.error('ERRO INTERNO:', erro);

    if (res.headersSent) {
        return next(erro);
    }

    return res.status(500).json({
        mensagem: 'Erro interno no servidor.'
    });
});

// ======================================================
// INICIALIZAÇÃO DO SERVIDOR
// ======================================================

const PORT = process.env.PORT || 3000;

servidor.listen(PORT, () => {
    console.log(
        `Servidor rodando em http://localhost:${PORT}`
    );

    try {
        iniciarJobReconciliacao();
    } catch (erro) {
        console.error(
            'Erro ao iniciar o job de reconciliação:',
            erro
        );
    }
});

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    app,
    servidor,
    io
};
