
const pagamentoServices = require('../services/pagamentoServices.js');

// --------------------------------------------------
// RECEBER NOTIFICAÇÃO DO MERCADO PAGO
// --------------------------------------------------

async function receberNotificacao(req, res) {
    try {
        // Identificar o tipo de notificação
        const tipo = req.query.type || req.body?.type;

        // Identificar o ID do recurso
        const dataId =
            req.query['data.id'] ||
            req.body?.data?.id;

        // Ignorar notificações que não sejam de pagamentos
        if (tipo !== 'payment') {
            return res.status(200).json({
                sucesso: true,
                mensagem: 'Notificação recebida, sem processamento necessário.'
            });
        }

        // Validar identificador do pagamento
        if (!dataId) {
            return res.status(400).json({
                sucesso: false,
                mensagem: 'ID do pagamento não informado.'
            });
        }

        // Processar notificação no Service
        await pagamentoServices.processarNotificacaoWebhook(
            String(dataId)
        );

        return res.status(200).json({
            sucesso: true,
            mensagem: 'Notificação processada com sucesso.'
        });

    } catch (erro) {
        console.error(
            'Erro ao processar Webhook do Mercado Pago:',
            erro.message
        );

        // Resposta 500 permite que o provedor tente entregar novamente
        return res.status(500).json({
            sucesso: false,
            mensagem: 'Não foi possível processar a notificação.'
        });
    }
}

// --------------------------------------------------
// EXPORTAÇÕES
// --------------------------------------------------

module.exports = {
    receberNotificacao
};
