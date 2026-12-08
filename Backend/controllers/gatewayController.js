
const gatewayServices = require('../services/gatewayServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

// --------------------------------------------------
// 1. INICIAR CONEXÃO COM MERCADO PAGO
// --------------------------------------------------

async function iniciarConexao(req, res) {
    try {
        const colaboradorId = req.usuario.id;

        const urlAutorizacao = await gatewayServices.iniciarConexao(
            colaboradorId
        );

        return res.redirect(urlAutorizacao);

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// --------------------------------------------------
// 2. CALLBACK DO MERCADO PAGO
// --------------------------------------------------

async function callback(req, res) {
    try {
        const { code, state, error } = req.query;

        const urlFrontend = process.env.FRONTEND_GATEWAY_CALLBACK_URL;

        if (!urlFrontend) {
            throw new Error(
                'URL de retorno do Frontend não configurada.'
            );
        }

        // Verificar se o colaborador cancelou ou recusou a autorização
        if (error) {
            const destino = new URL(urlFrontend);

            destino.searchParams.set('status', 'erro');
            destino.searchParams.set('motivo', 'autorizacao_recusada');

            return res.redirect(destino.toString());
        }

        // Validar os parâmetros recebidos
        if (!code || !state) {
            throw new Error(
                'Código ou state não recebido pelo callback.'
            );
        }

        // Concluir conexão e salvar os dados da conta
        await gatewayServices.concluirConexao(code, state);

        // Redirecionar para o Frontend
        const destino = new URL(urlFrontend);

        destino.searchParams.set('status', 'conectado');

        return res.redirect(destino.toString());

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// --------------------------------------------------
// 3. DESCONECTAR CONTA DO MERCADO PAGO
// --------------------------------------------------

async function desconectar(req, res) {
    try {
        const colaboradorId = req.usuario.id;

        await gatewayServices.desconectar(colaboradorId);

        return res.status(200).json({
            sucesso: true,
            mensagem: 'Conta do Mercado Pago desconectada com sucesso.'
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// --------------------------------------------------
// EXPORTAÇÕES
// --------------------------------------------------

module.exports = {
    iniciarConexao,
    callback,
    desconectar
};
