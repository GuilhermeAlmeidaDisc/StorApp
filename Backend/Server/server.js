
const path = require('path');
const http = require('http');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const { configurarChat } = require('./socket/chatSocket.js');
const { configurarNotificacaoSocket } = require('./socket/notificacaoSocket.js');
const { autenticarSocket } = require('../Middleware/autenticarSocket.js');
const { iniciarJobReconciliacao } = require('./jobs/reconciliacaoPagamentos.js');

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
const contatoRoutes = require('../routers/contatoRoutes.js');
const pagamentoRoutes = require('../routers/pagamentoRoutes.js');

const app = express();
app.set('trust proxy', 1);

const origensPermitidas = (process.env.FRONTEND_URL || '')
    .split(',')
    .map(origem => origem.trim())
    .filter(Boolean);

function validarOrigem(origem, callback) {
  if (!origem) {
    return callback(null, true);
  }

  const localhostPermitido =
    /^http:\/\/localhost:\d+$/.test(origem);

  if (
    origensPermitidas.includes(origem) ||
    localhostPermitido
  ) {
    return callback(null, true);
  }

  return callback(new Error('Origem não autorizada pelo CORS.'));
}

app.use(cors({
    origin: validarOrigem,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const servidor = http.createServer(app);

const io = new Server(servidor, {
    cors: {
        origin: validarOrigem,
        methods: ['GET', 'POST']
    }
});

io.use(autenticarSocket);

configurarChat(io);
configurarNotificacaoSocket(io);

// Verificação de disponibilidade da API.
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        mensagem: 'API StorAPP funcionando.'
    });
});

// Rotas.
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
app.use('/pagamentos', pagamentoRoutes);

// Rota não encontrada.
app.use((req, res) => {
    res.status(404).json({
        mensagem: 'Rota não encontrada.'
    });
});

// Tratamento global de erros.
app.use((erro, req, res, next) => {
    console.error('ERRO INTERNO:', erro);

    if (res.headersSent) {
        return next(erro);
    }

    res.status(500).json({
        mensagem: 'Erro interno no servidor.'
    });
});

// Inicialização.
const PORT = Number(process.env.PORT) || 3000;

servidor.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor StorAPP iniciado na porta ${PORT}.`);

    Promise.resolve()
        .then(() => iniciarJobReconciliacao())
        .catch(erro => {
            console.error('Erro ao iniciar reconciliação:', erro);
        });
});

module.exports = {
    app,
    servidor,
    io
};
