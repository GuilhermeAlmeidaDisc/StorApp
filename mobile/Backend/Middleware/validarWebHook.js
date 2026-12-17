
const crypto = require('crypto');

function validarWebhook(req, res, next) {
    try {
        const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;

        // Verificar configuração da chave secreta
        if (!secret) {
            console.error('Chave secreta do Webhook não configurada.');

            return res.status(500).json({
                sucesso: false,
                mensagem: 'Erro na configuração do Webhook.'
            });
        }

        // Obter cabeçalhos e identificador do recurso
        const xSignature = req.headers['x-signature'];
        const xRequestId = req.headers['x-request-id'];
        const dataIdOriginal = req.query['data.id'];

        // Validar presença e formato dos identificadores
        if (
            typeof xSignature !== 'string' ||
            typeof xRequestId !== 'string' ||
            typeof dataIdOriginal !== 'string' ||
            !xSignature.trim() ||
            !xRequestId.trim() ||
            !dataIdOriginal.trim()
        ) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Assinatura ou identificadores ausentes ou inválidos.'
            });
        }

        // Normalizar o ID do recurso
        const dataId = dataIdOriginal.trim().toLowerCase();

        // Separar os componentes da assinatura
        const partes = xSignature.split(',');

        let timestamp;
        let assinaturaRecebida;

        for (const parte of partes) {
            const [chave, valor] = parte.trim().split('=', 2);

            if (chave === 'ts') {
                timestamp = valor;
            }

            if (chave === 'v1') {
                assinaturaRecebida = valor;
            }
        }

        // Validar timestamp
        if (!timestamp || !/^\d+$/.test(timestamp)) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Timestamp da assinatura inválido.'
            });
        }

        // Validar formato da assinatura SHA-256
        if (
            !assinaturaRecebida ||
            !/^[a-fA-F0-9]{64}$/.test(assinaturaRecebida)
        ) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Formato de assinatura inválido.'
            });
        }

        // Montar manifesto conforme o padrão do Mercado Pago
        const manifest =
            `id:${dataId};request-id:${xRequestId};ts:${timestamp};`;

        // Calcular assinatura esperada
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

        // Comparar assinaturas de maneira segura
        if (
            !crypto.timingSafeEqual(
                assinaturaBuffer,
                esperadaBuffer
            )
        ) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Assinatura do Webhook inválida.'
            });
        }

        // Assinatura válida: continuar execução
        return next();

    } catch (erro) {
        console.error(
            'Erro ao validar Webhook:',
            erro.message
        );

        return res.status(500).json({
            sucesso: false,
            mensagem: 'Erro ao validar a notificação.'
        });
    }
}

module.exports = {
    validarWebhook
};
