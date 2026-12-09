
const crypto = require('crypto');

const { conexao } = require('../connection/db.js');

const gatewayServices = require('./gatewayServices.js');

const {
    ErroAplicacao,
    CODIGOS_ERRO
} = require('../Middleware/erros.js');

const pagamentoModel = require('../models/pagamentoModel.js');

// ======================================================
// CALCULAR COMISSÃO
// ======================================================

function calcularComissao(valor) {
    valor = Number(valor);

    if (!Number.isFinite(valor) || valor <= 0) {
        throw new ErroAplicacao(
            'Valor do serviço inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const valorCentavos = Math.round(valor * 100);

    const percentual_comissao = 15;

    const comissaoCentavos = Math.round(
        valorCentavos * percentual_comissao / 100
    );

    const valorColaboradorCentavos =
        valorCentavos - comissaoCentavos;

    return {
        valor: valorCentavos / 100,
        percentual_comissao,
        comissao: comissaoCentavos / 100,
        valor_repasse: valorColaboradorCentavos / 100
    };
}

// ======================================================
// CRIAR PAGAMENTO
// ======================================================

async function criarPagamento(dados, clienteId) {
    const {
        pedido_id,
        metodo,
        idempotency_key,
        payer
    } = dados;

    // 1. Validar cliente
    if (
        !Number.isInteger(Number(clienteId)) ||
        Number(clienteId) <= 0
    ) {
        throw new ErroAplicacao(
            'Cliente inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 2. Validar pedido
    if (
        !Number.isInteger(Number(pedido_id)) ||
        Number(pedido_id) <= 0
    ) {
        throw new ErroAplicacao(
            'Pedido inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 3. Validar método
    const metodosPermitidos = ['pix', 'cartao_credito'];

    if (!metodosPermitidos.includes(metodo)) {
        throw new ErroAplicacao(
            'Método de pagamento não permitido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 4. Validar dados do pagador
    if (
        !payer ||
        typeof payer.email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payer.email)
    ) {
        throw new ErroAplicacao(
            'E-mail do pagador inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 5. Validar dados específicos do cartão
    if (metodo === 'cartao_credito') {
        if (
            typeof dados.token !== 'string' ||
            !dados.token.trim() ||
            typeof dados.payment_method_id !== 'string' ||
            !dados.payment_method_id.trim() ||
            !Number.isInteger(Number(dados.installments)) ||
            Number(dados.installments) < 1
        ) {
            throw new ErroAplicacao(
                'Dados do cartão incompletos ou inválidos.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        if (
            !payer.identification ||
            !payer.identification.type ||
            !payer.identification.number
        ) {
            throw new ErroAplicacao(
                'Documento do pagador não informado.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }
    }

    // 6. Validar chave de idempotência
    // O frontend deve reutilizar a mesma chave ao repetir
    // uma tentativa da mesma cobrança.
    if (
        idempotency_key !== undefined &&
        (
            typeof idempotency_key !== 'string' ||
            idempotency_key.length < 10 ||
            idempotency_key.length > 64
        )
    ) {
        throw new ErroAplicacao(
            'Chave de idempotência inválida.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const chaveIdempotencia = idempotency_key || crypto.randomUUID();

    // 7. Buscar pedido
    const [pedidos] = await conexao.execute(
        `SELECT
            id,
            cliente_id,
            colaborador_id,
            valor_total,
            status
         FROM pedidos
         WHERE id = ?
         LIMIT 1`,
        [pedido_id]
    );

    if (pedidos.length === 0) {
        throw new ErroAplicacao(
            'Pedido não encontrado.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const pedido = pedidos[0];

    // 8. Verificar proprietário do pedido
    if (Number(pedido.cliente_id) !== Number(clienteId)) {
        throw new ErroAplicacao(
            'Você não tem autorização para pagar este pedido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 9. Verificar status do pedido
    if (pedido.status !== 'aceito') {
        throw new ErroAplicacao(
            'Este pedido não está disponível para pagamento.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 10. Verificar pagamentos anteriores
    const pagamentos = await pagamentoModel.buscarPorPedidoId(
        pedido.id
    );

    const pagamentoAprovado = pagamentos.find(
        pagamento => pagamento.status === 'pago'
    );

    if (pagamentoAprovado) {
        throw new ErroAplicacao(
            'Este pedido já possui um pagamento aprovado.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const pagamentoPendente = pagamentos.find(
        pagamento => pagamento.status === 'pendente'
    );

    if (pagamentoPendente) {
        throw new ErroAplicacao(
            'Este pedido já possui um pagamento pendente.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 11. Calcular valores usando o valor do banco
    const valores = calcularComissao(pedido.valor_total);

    // 12. Obter Access Token do colaborador
    const accessToken = await gatewayServices.obterAccessToken(
        pedido.colaborador_id
    );

    if (!accessToken) {
        throw new ErroAplicacao(
            'O colaborador não possui uma conta Mercado Pago válida.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 13. Montar dados do pagador
    const dadosPagador = {
        email: payer.email
    };

    if (payer.identification) {
        dadosPagador.identification = {
            type: payer.identification.type,
            number: String(payer.identification.number)
        };
    }

    if (payer.first_name) {
        dadosPagador.first_name = payer.first_name;
    }

    if (payer.last_name) {
        dadosPagador.last_name = payer.last_name;
    }

    // 14. Montar cobrança
    const cobranca = {
        transaction_amount: valores.valor,
        description: `Pagamento do pedido StorApp #${pedido.id}`,
        payment_method_id: metodo === 'pix'
            ? 'pix'
            : dados.payment_method_id,
        payer: dadosPagador,

        // Comissão da StorApp no Split 1:1
        application_fee: valores.comissao,

        // Identificador interno do pedido
        external_reference: `storapp-pedido-${pedido.id}`
    };

    // Dados específicos do cartão
    if (metodo === 'cartao_credito') {
        cobranca.token = dados.token;
        cobranca.installments = Number(dados.installments);

        if (dados.issuer_id) {
            cobranca.issuer_id = String(dados.issuer_id);
        }
    }

    // URL pública do webhook, configurada no .env
    if (process.env.MERCADO_PAGO_WEBHOOK_URL) {
        cobranca.notification_url =
            process.env.MERCADO_PAGO_WEBHOOK_URL;
    }

    // 15. Enviar cobrança ao Mercado Pago
    const resposta = await fetch(
        'https://api.mercadopago.com/v1/payments',
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Idempotency-Key': chaveIdempotencia
            },
            body: JSON.stringify(cobranca)
        }
    );

    const respostaMP = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        console.error('Erro ao criar pagamento no Mercado Pago:', {
            status: resposta.status,
            mensagem: respostaMP.message,
            causa: respostaMP.cause
        });

        throw new ErroAplicacao(
            'Não foi possível iniciar o pagamento.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (!respostaMP.id) {
        throw new Error(
            'O Mercado Pago não retornou o ID da transação.'
        );
    }

    // 16. Calcular taxa do gateway, quando retornada
    const taxaGateway = Array.isArray(respostaMP.fee_details)
        ? respostaMP.fee_details.reduce(
            (total, taxa) => total + Number(taxa.amount || 0),
            0
        )
        : null;

    // 17. Salvar pagamento no banco
    const pagamentoId = await pagamentoModel.cadastrar({
        pedido_id: pedido.id,
        valor: valores.valor,
        comissao: valores.comissao,
        percentual_comissao: valores.percentual_comissao,
        taxa_gateway: taxaGateway,
        valor_repasse: valores.valor_repasse,
        metodo,
        id_transacao: String(respostaMP.id)
    });

    // 18. Atualizar status se o gateway já retornou
    // um resultado definitivo.
    const statusMapeados = {
        approved: 'pago',
        pending: 'pendente',
        in_process: 'pendente',
        authorized: 'pendente',
        rejected: 'falhou',
        cancelled: 'falhou',
        refunded: 'estornado',
        charged_back: 'estornado'
    };

    const statusInicial = statusMapeados[respostaMP.status];

    if (statusInicial && statusInicial !== 'pendente') {
        await pagamentoModel.atualizarStatus(
            pagamentoId,
            statusInicial,
            respostaMP.date_approved
                ? new Date(respostaMP.date_approved)
                : null
        );
    }

    // 19. Retornar dados seguros ao frontend
    return {
        sucesso: true,

        pagamento_id: pagamentoId,
        pedido_id: pedido.id,
        transacao_id: String(respostaMP.id),

        valor: valores.valor,
        comissao: valores.comissao,
        percentual_comissao: valores.percentual_comissao,
        valor_repasse: valores.valor_repasse,

        metodo,
        status: statusInicial || 'pendente',

        pix: metodo === 'pix'
            ? {
                qr_code: respostaMP.point_of_interaction
                    ?.transaction_data?.qr_code || null,

                qr_code_base64: respostaMP.point_of_interaction
                    ?.transaction_data?.qr_code_base64 || null,

                ticket_url: respostaMP.point_of_interaction
                    ?.transaction_data?.ticket_url || null
            }
            : null,

        cartao: metodo === 'cartao_credito'
            ? {
                status_detail: respostaMP.status_detail || null
            }
            : null
    };
}

// ======================================================
// PROCESSAR NOTIFICAÇÃO DO WEBHOOK
// ======================================================

async function processarNotificacaoWebhook(dataId) {
    if (!dataId || !/^\d+$/.test(String(dataId))) {
        throw new Error('ID de pagamento inválido.');
    }

    // 1. Buscar pagamento e colaborador
    const [pagamentos] = await conexao.execute(
        `SELECT
            p.id,
            p.pedido_id,
            p.valor,
            p.status,
            p.id_transacao,
            pe.colaborador_id
         FROM pagamentos p
         INNER JOIN pedidos pe
            ON pe.id = p.pedido_id
         WHERE p.id_transacao = ?
         LIMIT 1`,
        [String(dataId)]
    );

    if (pagamentos.length === 0) {
        throw new Error('Pagamento não encontrado no StorApp.');
    }

    const pagamentoLocal = pagamentos[0];

    // 2. Obter Access Token
    const accessToken = await gatewayServices.obterAccessToken(
        pagamentoLocal.colaborador_id
    );

    if (!accessToken) {
        throw new Error('Não foi possível obter o token do Mercado Pago.');
    }

    // 3. Consultar pagamento no Mercado Pago
    const resposta = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(dataId)}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/json'
            }
        }
    );

    if (!resposta.ok) {
        const erroApi = await resposta.json().catch(() => ({}));

        console.error('Erro na consulta ao Mercado Pago:', {
            status: resposta.status,
            mensagem: erroApi.message
        });

        throw new Error(
            'Não foi possível consultar o pagamento no Mercado Pago.'
        );
    }

    const pagamentoMP = await resposta.json();

    // 4. Conferir ID
    if (String(pagamentoMP.id) !== String(dataId)) {
        throw new Error(
            'O ID retornado pelo Mercado Pago não corresponde à consulta.'
        );
    }

    // 5. Conferir valor e moeda
    const valorLocalCentavos = Math.round(
        Number(pagamentoLocal.valor) * 100
    );

    const valorMPCentavos = Math.round(
        Number(pagamentoMP.transaction_amount) * 100
    );

    if (
        !Number.isFinite(valorLocalCentavos) ||
        !Number.isFinite(valorMPCentavos) ||
        valorLocalCentavos !== valorMPCentavos ||
        pagamentoMP.currency_id !== 'BRL'
    ) {
        throw new Error(
            'O valor ou a moeda do pagamento não correspondem ao registro local.'
        );
    }

    // 6. Conferir referência do pedido
    if (
        pagamentoMP.external_reference !==
        `storapp-pedido-${pagamentoLocal.pedido_id}`
    ) {
        throw new Error(
            'A referência do pagamento não corresponde ao pedido.'
        );
    }

    // 7. Mapear status
    const statusMapeados = {
        approved: 'pago',
        pending: 'pendente',
        in_process: 'pendente',
        authorized: 'pendente',
        rejected: 'falhou',
        cancelled: 'falhou',
        refunded: 'estornado',
        charged_back: 'estornado'
    };

    const novoStatus = statusMapeados[pagamentoMP.status];

    if (!novoStatus) {
        throw new Error(
            `Status do Mercado Pago não reconhecido: ${pagamentoMP.status}`
        );
    }

    // 8. Atualizar banco com transação
    const conexaoTransacao = await conexao.getConnection();

    try {
        await conexaoTransacao.beginTransaction();

        const [pagamentosBloqueados] =
            await conexaoTransacao.execute(
                `SELECT id, status
                 FROM pagamentos
                 WHERE id = ?
                 FOR UPDATE`,
                [pagamentoLocal.id]
            );

        if (pagamentosBloqueados.length === 0) {
            throw new Error(
                'Pagamento não encontrado durante a atualização.'
            );
        }

        const statusAtual = pagamentosBloqueados[0].status;

        let statusFinal = novoStatus;

        // Não regredir pagamento aprovado
        if (
            statusAtual === 'pago' &&
            ['pendente', 'falhou'].includes(novoStatus)
        ) {
            statusFinal = 'pago';
        }

        // Não reverter um estorno
        if (
            statusAtual === 'estornado' &&
            novoStatus !== 'estornado'
        ) {
            statusFinal = 'estornado';
        }

        if (statusAtual !== statusFinal) {
            await conexaoTransacao.execute(
                `UPDATE pagamentos
                 SET status = ?,
                     pago_em = CASE
                         WHEN ? = 'pago'
                         THEN COALESCE(pago_em, ?)
                         ELSE pago_em
                     END
                 WHERE id = ?`,
                [
                    statusFinal,
                    statusFinal,
                    pagamentoMP.date_approved
                        ? new Date(pagamentoMP.date_approved)
                        : new Date(),
                    pagamentoLocal.id
                ]
            );
        }

        await conexaoTransacao.commit();

        return {
            sucesso: true,
            pagamento_id: pagamentoLocal.id,
            transacao_id: String(dataId),
            status_anterior: statusAtual,
            status_atual: statusFinal
        };

    } catch (erro) {
        await conexaoTransacao.rollback();
        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

module.exports = {
    calcularComissao,
    criarPagamento,
    processarNotificacaoWebhook
};
