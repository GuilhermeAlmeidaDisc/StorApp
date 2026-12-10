
const crypto = require('crypto');

function validarWebhook(req, res, next) {
    try {
        const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;

        if (!secret) {
            console.error('Chave secreta do Webhook não configurada.');

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro na configuração do Webhook.'
            });
        }

        const xSignature = req.headers['x-signature'];
        const xRequestId = req.headers['x-request-id'];
        const dataId = req.query['data.id'];

        if (!xSignature || !xRequestId || !dataId) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Assinatura ou identificadores ausentes.'
            });
        }

        const partes = xSignature.split(',');

        let timestamp;
        let assinaturaRecebida;

        for (const parte of partes) {
            const [chave, valor] = parte.trim().split('=');

            if (chave === 'ts') timestamp = valor;
            if (chave === 'v1') assinaturaRecebida = valor;
        }

        // Valida se o timestamp contém apenas números.
        if (!timestamp || !/^\d+$/.test(timestamp)) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Timestamp da assinatura inválido.'
            });
        }

        // SHA-256 em hexadecimal deve possuir exatamente 64 caracteres.
        if (
            !assinaturaRecebida ||
            !/^[a-fA-F0-9]{64}$/.test(assinaturaRecebida)
        ) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Formato de assinatura inválido.'
            });
        }

        const manifest = `id:${dataId};request-id:${xRequestId};ts:${timestamp};`;

        const assinaturaEsperada = crypto
            .createHmac('sha256', secret)
            .update(manifest)
            .digest('hex');

        const assinaturaBuffer = Buffer.from(
            assinaturaRecebida,
            'hex'
        );

        const esperadaBuffer = Buffer.from(
            assinaturaEsperada,
            'hex'
        );

        if (!crypto.timingSafeEqual(assinaturaBuffer, esperadaBuffer)) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Assinatura do Webhook inválida.'
            });
        }

        return next();

    } catch (erro) {
        console.error('Erro ao validar Webhook:', erro.message);

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao validar a notificação.'
        });
    }
}

module.exports = { validarWebhook };
