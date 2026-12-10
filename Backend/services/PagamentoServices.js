const { conexao } = require('../connection/db.js');

const gatewayServices = require('./gatewayServices.js');

const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const pagamentoModel = require('../models/pagamentoModel.js');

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

    // 4. Validar chave de idempotência
    if (
        typeof idempotency_key !== 'string' ||
        idempotency_key.trim().length < 10 ||
        idempotency_key.trim().length > 64
    ) {
        throw new ErroAplicacao(
            'Chave de idempotência inválida ou não informada.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const chaveIdempotencia = idempotency_key.trim();

    // 5. Validar pagador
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

    // 6. Validar dados do cartão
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
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const pedido = pedidos[0];

    // 8. Verificar proprietário
    if (Number(pedido.cliente_id) !== Number(clienteId)) {
        throw new ErroAplicacao(
            'Você não tem autorização para pagar este pedido.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    // 9. Função para recuperar uma cobrança existente
    async function recuperarPagamentoExistente(pagamento) {
        if (Number(pagamento.pedido_id) !== Number(pedido.id)) {
            throw new ErroAplicacao(
                'Esta chave de idempotência já foi utilizada em outro pedido.',
                CODIGOS_ERRO.CONFLITO
            );
        }

        if (!pagamento.id_transacao) {
            throw new ErroAplicacao(
                'A tentativa de pagamento já existe, mas ainda não possui uma transação confirmada no gateway. Aguarde a reconciliação.',
                CODIGOS_ERRO.CONFLITO
            );
        }

        const accessToken = await gatewayServices.obterAccessToken(
            pedido.colaborador_id
        );

        if (!accessToken) {
            throw new ErroAplicacao(
                'Não foi possível acessar a conta Mercado Pago do colaborador.',
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        const resposta = await fetch(
            `https://api.mercadopago.com/v1/payments/${encodeURIComponent(pagamento.id_transacao)}`,
            {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    Accept: 'application/json'
                }
            }
        );

        if (!resposta.ok) {
            throw new ErroAplicacao(
                'Não foi possível recuperar o pagamento existente.',
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        const pagamentoMP = await resposta.json();

        if (
            String(pagamentoMP.id) !== String(pagamento.id_transacao) ||
            pagamentoMP.external_reference !== `storapp-pedido-${pedido.id}` ||
            pagamentoMP.currency_id !== 'BRL' ||
            Math.round(Number(pagamentoMP.transaction_amount) * 100) !==
                Math.round(Number(pagamento.valor) * 100)
        ) {
            throw new ErroAplicacao(
                'Os dados da transação não correspondem ao pagamento registrado.',
                CODIGOS_ERRO.CONFLITO
            );
        }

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

        const status = statusMapeados[pagamentoMP.status];

        if (!status) {
            throw new ErroAplicacao(
                'Status do pagamento não reconhecido.',
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        return {
            sucesso: true,
            reutilizado: true,
            pagamento_id: pagamento.id,
            pedido_id: pedido.id,
            transacao_id: String(pagamentoMP.id),
            valor: Number(pagamento.valor),
            comissao: Number(pagamento.comissao),
            percentual_comissao: Number(pagamento.percentual_comissao),
            valor_repasse: Number(pagamento.valor_repasse),
            metodo: pagamento.metodo,
            status,

            pix: pagamento.metodo === 'pix'
                ? {
                    qr_code: pagamentoMP.point_of_interaction
                        ?.transaction_data?.qr_code || null,

                    qr_code_base64: pagamentoMP.point_of_interaction
                        ?.transaction_data?.qr_code_base64 || null,

                    ticket_url: pagamentoMP.point_of_interaction
                        ?.transaction_data?.ticket_url || null
                }
                : null,

            cartao: pagamento.metodo === 'cartao_credito'
                ? {
                    status_detail: pagamentoMP.status_detail || null
                }
                : null
        };
    }

    // 10. Verificar se a chave já foi utilizada
    const pagamentoExistente =
        await pagamentoModel.buscarPorChaveIdempotencia(
            chaveIdempotencia
        );

    if (pagamentoExistente) {
        return recuperarPagamentoExistente(pagamentoExistente);
    }

    // 11. Verificar se o pedido está disponível para pagamento
    if (pedido.status !== 'aceito') {
        throw new ErroAplicacao(
            'Este pedido não está disponível para pagamento.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 12. Verificar pagamentos anteriores do pedido
    const pagamentos = await pagamentoModel.buscarPorPedidoId(
        pedido.id
    );

    const pagamentoAprovado = pagamentos.find(
        pagamento => pagamento.status === 'pago'
    );

    if (pagamentoAprovado) {
        throw new ErroAplicacao(
            'Este pedido já possui um pagamento aprovado.',
            CODIGOS_ERRO.CONFLITO
        );
    }

    const pagamentoPendente = pagamentos.find(
        pagamento => pagamento.status === 'pendente'
    );

    if (pagamentoPendente) {
        throw new ErroAplicacao(
            'Este pedido já possui um pagamento pendente.',
            CODIGOS_ERRO.CONFLITO
        );
    }

    // 13. Calcular valores
    const valores = calcularComissao(pedido.valor_total);

    // 14. Obter token do colaborador
    const accessToken = await gatewayServices.obterAccessToken(
        pedido.colaborador_id
    );

    if (!accessToken) {
        throw new ErroAplicacao(
            'O colaborador não possui uma conta Mercado Pago válida.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 15. Montar dados do pagador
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

    // 16. Montar cobrança
    const cobranca = {
        transaction_amount: valores.valor,
        description: `Pagamento do pedido StorApp #${pedido.id}`,

        payment_method_id: metodo === 'pix'
            ? 'pix'
            : dados.payment_method_id,

        payer: dadosPagador,

        application_fee: valores.comissao,

        external_reference: `storapp-pedido-${pedido.id}`
    };

    if (metodo === 'cartao_credito') {
        cobranca.token = dados.token;
        cobranca.installments = Number(dados.installments);

        if (dados.issuer_id) {
            cobranca.issuer_id = String(dados.issuer_id);
        }
    }

    if (process.env.MERCADO_PAGO_WEBHOOK_URL) {
        cobranca.notification_url =
            process.env.MERCADO_PAGO_WEBHOOK_URL;
    }

    // 17. Enviar cobrança ao Mercado Pago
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

    // 18. Calcular taxa do gateway
    const taxaGateway = Array.isArray(respostaMP.fee_details)
        ? respostaMP.fee_details.reduce(
            (total, taxa) => total + Number(taxa.amount || 0),
            0
        )
        : null;

    // 19. Mapear status inicial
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

    if (!statusInicial) {
        throw new Error(
            `Status do Mercado Pago não reconhecido: ${respostaMP.status}`
        );
    }

    // 20. Salvar pagamento no banco
    let pagamentoId;

    try {
        pagamentoId = await pagamentoModel.cadastrar({
            pedido_id: pedido.id,
            valor: valores.valor,
            comissao: valores.comissao,
            percentual_comissao: valores.percentual_comissao,
            taxa_gateway: taxaGateway,
            valor_repasse: valores.valor_repasse,
            metodo,
            id_transacao: String(respostaMP.id),
            idempotency_key: chaveIdempotencia
        });

    } catch (erro) {
        // Se outra requisição gravou a mesma chave primeiro,
        // recuperamos o pagamento já registrado.
        if (erro.code === 'ER_DUP_ENTRY') {
            const pagamentoDuplicado =
                await pagamentoModel.buscarPorChaveIdempotencia(
                    chaveIdempotencia
                );

            if (pagamentoDuplicado) {
                return recuperarPagamentoExistente(
                    pagamentoDuplicado
                );
            }
        }

        throw erro;
    }

    // 21. Atualizar status definitivo
    if (statusInicial !== 'pendente') {
        await pagamentoModel.atualizarStatus(
            pagamentoId,
            statusInicial,
            respostaMP.date_approved
                ? new Date(respostaMP.date_approved)
                : null
        );
    }

    // 22. Retornar dados ao frontend
    return {
        sucesso: true,
        reutilizado: false,
        pagamento_id: pagamentoId,
        pedido_id: pedido.id,
        transacao_id: String(respostaMP.id),

        valor: valores.valor,
        comissao: valores.comissao,
        percentual_comissao: valores.percentual_comissao,
        valor_repasse: valores.valor_repasse,

        metodo,
        status: statusInicial,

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


async function processarNotificacaoWebhook(dataId) {
    if (!dataId || !/^\d+$/.test(String(dataId))) {
        throw new Error('ID de pagamento inválido.');
    }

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

    const accessToken = await gatewayServices.obterAccessToken(
        pagamentoLocal.colaborador_id
    );

    if (!accessToken) {
        throw new Error('Não foi possível obter o token do Mercado Pago.');
    }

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

    if (String(pagamentoMP.id) !== String(dataId)) {
        throw new Error(
            'O ID retornado pelo Mercado Pago não corresponde à consulta.'
        );
    }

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

    if (
        pagamentoMP.external_reference !==
        `storapp-pedido-${pagamentoLocal.pedido_id}`
    ) {
        throw new Error(
            'A referência do pagamento não corresponde ao pedido.'
        );
    }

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

async function buscarPorChaveIdempotencia(chave) {

}

module.exports = {
    calcularComissao,
    criarPagamento,
    processarNotificacaoWebhook
};
