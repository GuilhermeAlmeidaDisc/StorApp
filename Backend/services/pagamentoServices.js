
const { conexao } = require("../connection/db.js");

const gatewayServices = require("./gatewayServices.js");
const notificacaoServices = require("./notificacaoServices.js");

const { emitirNotificacao } = require("../Server/socket/notificacaoSocket.js");

const {
    ErroAplicacao,
    CODIGOS_ERRO
} = require("../Middleware/erros.js");

const pagamentoModel = require("../models/pagamentoModel.js");

// ======================================================
// CALCULAR COMISSÃO
// ======================================================

function calcularComissao(valor) {
    valor = Number(valor);

    if (!Number.isFinite(valor) || valor <= 0) {
        throw new ErroAplicacao(
            "Valor do serviço inválido.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const valorCentavos = Math.round(valor * 100);
    const percentual_comissao = 15;

    const comissaoCentavos = Math.round(
        (valorCentavos * percentual_comissao) / 100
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
// EMITIR NOTIFICAÇÕES EM TEMPO REAL
// ======================================================

function emitirNotificacoes(notificacoes = []) {
    for (const notificacao of notificacoes) {
        try {
            emitirNotificacao(
                notificacao.usuario_id,
                notificacao
            );
        } catch (erro) {
            // A falha no Socket.IO não deve desfazer
            // um pagamento já persistido no banco.
            console.error(
                "Erro ao emitir notificação de pagamento:",
                erro.message
            );
        }
    }
}


// ======================================================
// CRIAR NOTIFICAÇÃO DE MUDANÇA DE PAGAMENTO
// ======================================================

async function notificarMudancaPagamento(
    pedidoId,
    pagamentoId,
    statusAnterior,
    statusNovo,
    conexaoTransacao
) {
    // Não notificar se o status não mudou.
    if (statusAnterior === statusNovo) {
        return [];
    }

    const mensagens = {
        pago: {
            titulo: "Pagamento aprovado",
            mensagem: "O pagamento do pedido foi aprovado."
        },
        falhou: {
            titulo: "Falha no pagamento",
            mensagem: "Não foi possível aprovar o pagamento do pedido."
        },
        estornado: {
            titulo: "Pagamento estornado",
            mensagem: "O pagamento do pedido foi estornado."
        }
    };

    const configuracao = mensagens[statusNovo];

    // Não gerar notificações para estados intermediários.
    if (!configuracao) {
        return [];
    }

    const [participantes] = await conexaoTransacao.execute(
        `SELECT
            p.cliente_id,
            c.usuario_id AS colaborador_usuario_id
         FROM pedidos p
         INNER JOIN colaboradores c
            ON c.id = p.colaborador_id
         WHERE p.id = ?
         LIMIT 1`,
        [pedidoId]
    );

    if (!participantes.length) {
        throw new ErroAplicacao(
            "Não foi possível identificar os participantes do pedido.",
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const {
        cliente_id,
        colaborador_usuario_id
    } = participantes[0];

    const destinatarios = statusNovo === "falhou"
        ? [Number(cliente_id)]
        : [
            Number(cliente_id),
            Number(colaborador_usuario_id)
        ];

    const notificacoesCriadas = [];

    for (const usuarioId of destinatarios) {
        const notificacao = await notificacaoServices.cadastrar(
            {
                usuario_id: usuarioId,
                tipo: "pagamento",
                titulo: configuracao.titulo,
                mensagem: configuracao.mensagem,
                referencia_tipo: "pagamento",
                referencia_id: Number(pagamentoId)
            },
            conexaoTransacao
        );

        notificacoesCriadas.push(notificacao);
    }

    return notificacoesCriadas;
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
            "Cliente inválido.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 2. Validar pedido
    if (
        !Number.isInteger(Number(pedido_id)) ||
        Number(pedido_id) <= 0
    ) {
        throw new ErroAplicacao(
            "Pedido inválido.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 3. Validar método
    const metodosPermitidos = [
        "pix",
        "cartao_credito"
    ];

    if (!metodosPermitidos.includes(metodo)) {
        throw new ErroAplicacao(
            "Método de pagamento não permitido.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 4. Validar chave de idempotência
    if (
        typeof idempotency_key !== "string" ||
        idempotency_key.trim().length < 10 ||
        idempotency_key.trim().length > 64
    ) {
        throw new ErroAplicacao(
            "Chave de idempotência inválida ou não informada.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const chaveIdempotencia = idempotency_key.trim();

    // 5. Validar pagador
    if (
        !payer ||
        typeof payer.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payer.email)
    ) {
        throw new ErroAplicacao(
            "E-mail do pagador inválido.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // 6. Validar cartão
    if (metodo === "cartao_credito") {
        if (
            typeof dados.token !== "string" ||
            !dados.token.trim() ||
            typeof dados.payment_method_id !== "string" ||
            !dados.payment_method_id.trim() ||
            !Number.isInteger(Number(dados.installments)) ||
            Number(dados.installments) < 1
        ) {
            throw new ErroAplicacao(
                "Dados do cartão incompletos ou inválidos.",
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        if (
            !payer.identification ||
            !payer.identification.type ||
            !payer.identification.number
        ) {
            throw new ErroAplicacao(
                "Documento do pagador não informado.",
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }
    }

    // ==================================================
    // RECUPERAR PAGAMENTO EXISTENTE
    // ==================================================

    async function recuperarPagamentoExistente(pagamento, pedido) {
        if (
            Number(pagamento.pedido_id) !== Number(pedido.id)
        ) {
            throw new ErroAplicacao(
                "Esta chave de idempotência já foi utilizada em outro pedido.",
                CODIGOS_ERRO.CONFLITO
            );
        }

        if (!pagamento.id_transacao) {
            throw new ErroAplicacao(
                "A tentativa existe, mas ainda não possui uma transação confirmada. Aguarde a reconciliação.",
                CODIGOS_ERRO.CONFLITO
            );
        }

        const accessToken = await gatewayServices.obterAccessToken(
            pedido.colaborador_id
        );

        if (!accessToken) {
            throw new ErroAplicacao(
                "Não foi possível acessar a conta Mercado Pago do colaborador.",
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        const resposta = await fetch(
            `https://api.mercadopago.com/v1/payments/${encodeURIComponent(pagamento.id_transacao)}`,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    Accept: "application/json"
                }
            }
        );

        if (!resposta.ok) {
            throw new ErroAplicacao(
                "Não foi possível recuperar o pagamento existente.",
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        const pagamentoMP = await resposta.json();

        if (
            String(pagamentoMP.id) !== String(pagamento.id_transacao) ||
            pagamentoMP.external_reference !== `storapp-pedido-${pedido.id}` ||
            pagamentoMP.currency_id !== "BRL" ||
            Math.round(Number(pagamentoMP.transaction_amount) * 100) !==
                Math.round(Number(pagamento.valor) * 100)
        ) {
            throw new ErroAplicacao(
                "Os dados da transação não correspondem ao pagamento registrado.",
                CODIGOS_ERRO.CONFLITO
            );
        }

        const statusMapeados = {
            approved: "pago",
            pending: "pendente",
            in_process: "pendente",
            authorized: "pendente",
            rejected: "falhou",
            cancelled: "falhou",
            refunded: "estornado",
            charged_back: "estornado"
        };

        const status = statusMapeados[pagamentoMP.status];

        if (!status) {
            throw new ErroAplicacao(
                "Status do pagamento não reconhecido.",
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        // Sincronizar pagamento e reserva atomicamente.
        const conexaoTransacao = await conexao.getConnection();

        let statusFinal = status;
        let notificacoesCriadas = [];

        if (
            pagamento.status === "pago" &&
            ["pendente", "falhou"].includes(status)
        ) {
            statusFinal = "pago";
        }

        if (
            pagamento.status === "estornado" &&
            status !== "estornado"
        ) {
            statusFinal = "estornado";
        }

        try {
            await conexaoTransacao.beginTransaction();

            const reserva = await pagamentoModel.buscarReservaPorPedidoId(
                pedido.id,
                conexaoTransacao
            );

            if (
                reserva &&
                reserva.idempotency_key !== chaveIdempotencia
            ) {
                throw new ErroAplicacao(
                    "A reserva não corresponde à chave de idempotência do pagamento.",
                    CODIGOS_ERRO.CONFLITO
                );
            }

            if (pagamento.status !== statusFinal) {
                await pagamentoModel.atualizarStatus(
                    pagamento.id,
                    statusFinal,
                    pagamentoMP.date_approved
                        ? new Date(pagamentoMP.date_approved)
                        : null,
                    conexaoTransacao
                );

                notificacoesCriadas = await notificarMudancaPagamento(
                    pedido.id,
                    pagamento.id,
                    pagamento.status,
                    statusFinal,
                    conexaoTransacao
                );
            }

            if (reserva) {
                await pagamentoModel.atualizarReserva(
                    pedido.id,
                    {
                        status: "concluida",
                        id_transacao: String(pagamentoMP.id),
                        idempotency_key: chaveIdempotencia
                    },
                    conexaoTransacao
                );
            }

            await conexaoTransacao.commit();

        } catch (erro) {
            await conexaoTransacao.rollback();
            throw erro;

        } finally {
            conexaoTransacao.release();
        }

        // Emitir somente depois do COMMIT.
        emitirNotificacoes(notificacoesCriadas);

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
            status: statusFinal,

            pix:
                pagamento.metodo === "pix"
                    ? {
                        qr_code:
                            pagamentoMP.point_of_interaction?.transaction_data?.qr_code ||
                            null,

                        qr_code_base64:
                            pagamentoMP.point_of_interaction?.transaction_data
                                ?.qr_code_base64 || null,

                        ticket_url:
                            pagamentoMP.point_of_interaction?.transaction_data
                                ?.ticket_url || null
                    }
                    : null,

            cartao:
                pagamento.metodo === "cartao_credito"
                    ? {
                        status_detail: pagamentoMP.status_detail || null
                    }
                    : null
        };
    }

    // ==================================================
    // VERIFICAR PAGAMENTO EXISTENTE
    // ==================================================

    const pagamentoExistente =
        await pagamentoModel.buscarPorChaveIdempotencia(
            chaveIdempotencia
        );

    const [pedidosExistentes] = await conexao.execute(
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

    if (pedidosExistentes.length === 0) {
        throw new ErroAplicacao(
            "Pedido não encontrado.",
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const pedidoInicial = pedidosExistentes[0];

    if (
        Number(pedidoInicial.cliente_id) !== Number(clienteId)
    ) {
        throw new ErroAplicacao(
            "Você não tem autorização para pagar este pedido.",
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    if (pagamentoExistente) {
        return recuperarPagamentoExistente(
            pagamentoExistente,
            pedidoInicial
        );
    }

    // ==================================================
    // 9. RESERVAR O PEDIDO
    // ==================================================

    let pedido;
    let reservaCriadaOuRecuperada = false;

    const conexaoTransacao = await conexao.getConnection();

    try {
        await conexaoTransacao.beginTransaction();

        const [pedidos] = await conexaoTransacao.execute(
            `SELECT
                id,
                cliente_id,
                colaborador_id,
                valor_total,
                status
             FROM pedidos
             WHERE id = ?
             FOR UPDATE`,
            [pedido_id]
        );

        if (pedidos.length === 0) {
            throw new ErroAplicacao(
                "Pedido não encontrado.",
                CODIGOS_ERRO.NAO_ENCONTRADO
            );
        }

        pedido = pedidos[0];

        if (
            Number(pedido.cliente_id) !== Number(clienteId)
        ) {
            throw new ErroAplicacao(
                "Você não tem autorização para pagar este pedido.",
                CODIGOS_ERRO.NAO_AUTORIZADO
            );
        }

        // Verificar se a chave já está reservada para outro pedido.
        const [reservasPorChave] = await conexaoTransacao.execute(
            `SELECT
                pedido_id,
                idempotency_key,
                status
             FROM pedido_pagamento_reservas
             WHERE idempotency_key = ?
             LIMIT 1`,
            [chaveIdempotencia]
        );

        if (
            reservasPorChave.length > 0 &&
            Number(reservasPorChave[0].pedido_id) !== Number(pedido.id)
        ) {
            throw new ErroAplicacao(
                "Esta chave de idempotência já foi utilizada em outro pedido.",
                CODIGOS_ERRO.CONFLITO
            );
        }

        // Consultar a reserva do pedido.
        const [reservas] = await conexaoTransacao.execute(
            `SELECT *
             FROM pedido_pagamento_reservas
             WHERE pedido_id = ?
             LIMIT 1
             FOR UPDATE`,
            [pedido.id]
        );

        const reserva = reservas[0];

        if (reserva) {
            if (reserva.status === "concluida") {
                throw new ErroAplicacao(
                    "Este pedido já possui uma tentativa de pagamento registrada.",
                    CODIGOS_ERRO.CONFLITO
                );
            }

            if (
                reserva.status === "processando" &&
                reserva.idempotency_key !== chaveIdempotencia
            ) {
                throw new ErroAplicacao(
                    "Já existe uma tentativa de pagamento em processamento para este pedido.",
                    CODIGOS_ERRO.CONFLITO
                );
            }

            if (reserva.status === "falhou") {
                await conexaoTransacao.execute(
                    `UPDATE pedido_pagamento_reservas
                     SET idempotency_key = ?,
                         status = 'processando',
                         id_transacao = NULL
                     WHERE pedido_id = ?`,
                    [
                        chaveIdempotencia,
                        pedido.id
                    ]
                );
            }

        } else {
            // Verificar se já existe pagamento aprovado ou pendente.
            const [pagamentosAnteriores] = await conexaoTransacao.execute(
                `SELECT id, status
                 FROM pagamentos
                 WHERE pedido_id = ?
                   AND status IN ('pago', 'pendente')
                 LIMIT 1`,
                [pedido.id]
            );

            if (pagamentosAnteriores.length > 0) {
                throw new ErroAplicacao(
                    "Este pedido já possui um pagamento aprovado ou pendente.",
                    CODIGOS_ERRO.CONFLITO
                );
            }

            await conexaoTransacao.execute(
                `INSERT INTO pedido_pagamento_reservas (
                    pedido_id,
                    idempotency_key,
                    status
                ) VALUES (?, ?, 'processando')`,
                [
                    pedido.id,
                    chaveIdempotencia
                ]
            );
        }

        // Se havia uma reserva falha, verificar pagamentos anteriores.
        if (reserva && reserva.status === "falhou") {
            const [pagamentosAnteriores] = await conexaoTransacao.execute(
                `SELECT id, status
                 FROM pagamentos
                 WHERE pedido_id = ?
                   AND status IN ('pago', 'pendente')
                 LIMIT 1`,
                [pedido.id]
            );

            if (pagamentosAnteriores.length > 0) {
                throw new ErroAplicacao(
                    "Este pedido já possui um pagamento aprovado ou pendente.",
                    CODIGOS_ERRO.CONFLITO
                );
            }
        }

        if (pedido.status !== "aceito") {
            throw new ErroAplicacao(
                "Este pedido não está disponível para pagamento.",
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        await conexaoTransacao.commit();

        reservaCriadaOuRecuperada = true;

    } catch (erro) {
        await conexaoTransacao.rollback();
        throw erro;

    } finally {
        conexaoTransacao.release();
    }

    // ==================================================
    // 10. CALCULAR VALORES
    // ==================================================

    const valores = calcularComissao(pedido.valor_total);

    // ==================================================
    // 11. OBTER TOKEN DO COLABORADOR
    // ==================================================

    let accessToken;

    try {
        accessToken = await gatewayServices.obterAccessToken(
            pedido.colaborador_id
        );

        if (!accessToken) {
            throw new Error("Token do Mercado Pago indisponível.");
        }

    } catch (erro) {
        // Aqui a cobrança ainda não foi enviada ao gateway.
        if (reservaCriadaOuRecuperada) {
            await pagamentoModel.liberarReservaPorFalha(pedido.id);
        }

        throw new ErroAplicacao(
            "O colaborador não possui uma conta Mercado Pago válida.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // ==================================================
    // 12. MONTAR DADOS DO PAGADOR
    // ==================================================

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

    // ==================================================
    // 13. MONTAR COBRANÇA
    // ==================================================

    const cobranca = {
        transaction_amount: valores.valor,

        description: `Pagamento do pedido StorApp #${pedido.id}`,

        payment_method_id:
            metodo === "pix"
                ? "pix"
                : dados.payment_method_id,

        payer: dadosPagador,

        application_fee: valores.comissao,

        external_reference: `storapp-pedido-${pedido.id}`
    };

    if (metodo === "cartao_credito") {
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

    // ==================================================
    // 14. ENVIAR COBRANÇA AO MERCADO PAGO
    // ==================================================

    // Se houver timeout, a reserva permanece processando.
    // Uma repetição deverá utilizar exatamente a mesma chave.

    const resposta = await fetch(
        "https://api.mercadopago.com/v1/payments",
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-Idempotency-Key": chaveIdempotencia
            },
            body: JSON.stringify(cobranca)
        }
    );

    const respostaMP = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        console.error(
            "Erro ao criar pagamento no Mercado Pago:",
            {
                status: resposta.status,
                mensagem: respostaMP.message,
                causa: respostaMP.cause
            }
        );

        // Não liberar automaticamente:
        // a cobrança pode exigir reconciliação.
        throw new ErroAplicacao(
            "Não foi possível confirmar a criação do pagamento. A tentativa será mantida para reconciliação.",
            CODIGOS_ERRO.ERRO_INTERNO
        );
    }

    if (!respostaMP.id) {
        throw new Error(
            "O Mercado Pago não retornou o ID da transação."
        );
    }

    // Guardar imediatamente o ID da cobrança na reserva.
    const reservaComTransacao = await pagamentoModel.atualizarReserva(
        pedido.id,
        {
            status: "processando",
            id_transacao: String(respostaMP.id),
            idempotency_key: chaveIdempotencia
        }
    );

    if (!reservaComTransacao) {
        throw new Error(
            "A cobrança foi criada, mas não foi possível registrar sua referência na reserva."
        );
    }

    // ==================================================
    // 15. CALCULAR TAXA DO GATEWAY
    // ==================================================

    const taxaGateway = Array.isArray(respostaMP.fee_details)
        ? respostaMP.fee_details.reduce(
            (total, taxa) => total + Number(taxa.amount || 0),
            0
        )
        : null;

    // ==================================================
    // 16. MAPEAR STATUS INICIAL
    // ==================================================

    const statusMapeados = {
        approved: "pago",
        pending: "pendente",
        in_process: "pendente",
        authorized: "pendente",
        rejected: "falhou",
        cancelled: "falhou",
        refunded: "estornado",
        charged_back: "estornado"
    };

    const statusInicial = statusMapeados[respostaMP.status];

    if (!statusInicial) {
        throw new Error(
            `Status do Mercado Pago não reconhecido: ${respostaMP.status}`
        );
    }

    // ==================================================
    // 17. PERSISTIR PAGAMENTO E RESERVA
    // ==================================================

    let pagamentoId;
    let erroPersistencia = null;
    let notificacoesCriadas = [];

    const conexaoPersistencia = await conexao.getConnection();

    try {
        await conexaoPersistencia.beginTransaction();

        pagamentoId = await pagamentoModel.cadastrar(
            {
                pedido_id: pedido.id,
                valor: valores.valor,
                comissao: valores.comissao,
                percentual_comissao: valores.percentual_comissao,
                taxa_gateway: taxaGateway,
                valor_repasse: valores.valor_repasse,
                metodo,
                id_transacao: String(respostaMP.id),
                idempotency_key: chaveIdempotencia
            },
            conexaoPersistencia
        );

        if (statusInicial !== "pendente") {
            await pagamentoModel.atualizarStatus(
                pagamentoId,
                statusInicial,
                respostaMP.date_approved
                    ? new Date(respostaMP.date_approved)
                    : null,
                conexaoPersistencia
            );

            notificacoesCriadas = await notificarMudancaPagamento(
                pedido.id,
                pagamentoId,
                null,
                statusInicial,
                conexaoPersistencia
            );
        }

        const reservaAtualizada = await pagamentoModel.atualizarReserva(
            pedido.id,
            {
                status: "concluida",
                id_transacao: String(respostaMP.id),
                idempotency_key: chaveIdempotencia
            },
            conexaoPersistencia
        );

        if (!reservaAtualizada) {
            throw new Error(
                "Não foi possível concluir a reserva do pagamento."
            );
        }

        await conexaoPersistencia.commit();

    } catch (erro) {
        try {
            await conexaoPersistencia.rollback();
        } catch (erroRollback) {
            console.error(
                "Erro ao reverter a transação do pagamento:",
                erroRollback
            );
        }

        erroPersistencia = erro;

    } finally {
        conexaoPersistencia.release();
    }

    if (erroPersistencia) {
        if (erroPersistencia.code === "ER_DUP_ENTRY") {
            const pagamentoDuplicado =
                await pagamentoModel.buscarPorChaveIdempotencia(
                    chaveIdempotencia
                );

            if (pagamentoDuplicado) {
                return recuperarPagamentoExistente(
                    pagamentoDuplicado,
                    pedido
                );
            }
        }

        // A cobrança pode existir no gateway.
        // Manter a reserva para reconciliação.
        throw erroPersistencia;
    }

    // Emitir somente depois do COMMIT.
    emitirNotificacoes(notificacoesCriadas);

    // ==================================================
    // 20. RETORNAR DADOS AO FRONTEND
    // ==================================================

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

        pix:
            metodo === "pix"
                ? {
                    qr_code:
                        respostaMP.point_of_interaction?.transaction_data?.qr_code ||
                        null,

                    qr_code_base64:
                        respostaMP.point_of_interaction?.transaction_data
                            ?.qr_code_base64 || null,

                    ticket_url:
                        respostaMP.point_of_interaction?.transaction_data
                            ?.ticket_url || null
                }
                : null,

        cartao:
            metodo === "cartao_credito"
                ? {
                    status_detail: respostaMP.status_detail || null
                }
                : null
    };
}


// ======================================================
// PERSISTIR PAGAMENTO RECEBIDO DO GATEWAY
// ======================================================

async function persistirPagamentoGateway(pagamentoMP, reserva) {
    const pedidoId = Number(reserva.pedido_id);

    // Validar referência externa.
    if (
        pagamentoMP.external_reference !==
        `storapp-pedido-${pedidoId}`
    ) {
        throw new Error(
            "A referência externa não corresponde ao pedido."
        );
    }

    // Validar valor e moeda.
    const valorLocalCentavos = Math.round(
        Number(reserva.valor_total) * 100
    );

    const valorMPCentavos = Math.round(
        Number(pagamentoMP.transaction_amount) * 100
    );

    if (
        !Number.isFinite(valorLocalCentavos) ||
        !Number.isFinite(valorMPCentavos) ||
        valorLocalCentavos !== valorMPCentavos ||
        pagamentoMP.currency_id !== "BRL"
    ) {
        throw new Error(
            "O valor ou a moeda não correspondem ao pedido."
        );
    }

    // Identificar método de pagamento.
    let metodo;

    if (pagamentoMP.payment_method_id === "pix") {
        metodo = "pix";

    } else if (pagamentoMP.payment_type_id === "credit_card") {
        metodo = "cartao_credito";

    } else {
        throw new Error(
            "O método retornado pelo Mercado Pago não é permitido."
        );
    }

    // Mapear status do Mercado Pago.
    const statusMapeados = {
        approved: "pago",
        pending: "pendente",
        in_process: "pendente",
        authorized: "pendente",
        rejected: "falhou",
        cancelled: "falhou",
        refunded: "estornado",
        charged_back: "estornado"
    };

    const novoStatus = statusMapeados[pagamentoMP.status];

    if (!novoStatus) {
        throw new Error(
            `Status do Mercado Pago não reconhecido: ${pagamentoMP.status}`
        );
    }

    const valores = calcularComissao(reserva.valor_total);

    const taxaGateway = Array.isArray(pagamentoMP.fee_details)
        ? pagamentoMP.fee_details.reduce(
            (total, taxa) => total + Number(taxa.amount || 0),
            0
        )
        : null;

    const conexaoTransacao = await conexao.getConnection();

    let notificacoesCriadas = [];

    try {
        await conexaoTransacao.beginTransaction();

        // Bloquear o pedido para evitar persistências concorrentes.
        const [pedidos] = await conexaoTransacao.execute(
            `SELECT id
             FROM pedidos
             WHERE id = ?
             FOR UPDATE`,
            [pedidoId]
        );

        if (pedidos.length === 0) {
            throw new Error("Pedido não encontrado.");
        }

        // Verificar se a reserva ainda corresponde à cobrança.
        const reservaAtual = await pagamentoModel.buscarReservaPorPedidoId(
            pedidoId,
            conexaoTransacao
        );

        if (
            !reservaAtual ||
            reservaAtual.idempotency_key !== reserva.idempotency_key
        ) {
            throw new Error(
                "A reserva não corresponde à chave de idempotência esperada."
            );
        }

        if (
            reservaAtual.id_transacao &&
            String(reservaAtual.id_transacao) !== String(pagamentoMP.id)
        ) {
            throw new Error(
                "A reserva já está vinculada a outra transação."
            );
        }

        // Procurar pagamento pela transação e pela chave.
        const pagamentoPorTransacao =
            await pagamentoModel.buscarPorTransacao(
                String(pagamentoMP.id),
                conexaoTransacao
            );

        const pagamentoPorChave =
            await pagamentoModel.buscarPorChaveIdempotencia(
                reserva.idempotency_key,
                conexaoTransacao
            );

        if (
            pagamentoPorTransacao &&
            Number(pagamentoPorTransacao.pedido_id) !== pedidoId
        ) {
            throw new Error(
                "A transação já está vinculada a outro pedido."
            );
        }

        if (
            pagamentoPorChave &&
            (
                Number(pagamentoPorChave.pedido_id) !== pedidoId ||
                String(pagamentoPorChave.id_transacao) !==
                    String(pagamentoMP.id)
            )
        ) {
            throw new Error(
                "A chave de idempotência já está vinculada a outro pagamento."
            );
        }

        let pagamentoId;

        const pagamentoExistente =
            pagamentoPorTransacao || pagamentoPorChave;

        if (pagamentoExistente) {
            pagamentoId = pagamentoExistente.id;

        } else {
            pagamentoId = await pagamentoModel.cadastrar(
                {
                    pedido_id: pedidoId,
                    valor: valores.valor,
                    comissao: valores.comissao,
                    percentual_comissao: valores.percentual_comissao,
                    taxa_gateway: taxaGateway,
                    valor_repasse: valores.valor_repasse,
                    metodo,
                    id_transacao: String(pagamentoMP.id),
                    idempotency_key: reserva.idempotency_key
                },
                conexaoTransacao
            );
        }

        // Atualizar status sem regredir pagamento aprovado.
        const pagamentoAtual = pagamentoExistente;

        let statusFinal = novoStatus;

        if (
            pagamentoAtual?.status === "pago" &&
            ["pendente", "falhou"].includes(novoStatus)
        ) {
            statusFinal = "pago";
        }

        if (
            pagamentoAtual?.status === "estornado" &&
            novoStatus !== "estornado"
        ) {
            statusFinal = "estornado";
        }

        await pagamentoModel.atualizarStatus(
            pagamentoId,
            statusFinal,
            pagamentoMP.date_approved
                ? new Date(pagamentoMP.date_approved)
                : null,
            conexaoTransacao
        );

        notificacoesCriadas = await notificarMudancaPagamento(
            pedidoId,
            pagamentoId,
            pagamentoAtual?.status ?? null,
            statusFinal,
            conexaoTransacao
        );

        // Concluir reserva na mesma transação.
        const reservaAtualizada = await pagamentoModel.atualizarReserva(
            pedidoId,
            {
                status: "concluida",
                id_transacao: String(pagamentoMP.id),
                idempotency_key: reserva.idempotency_key
            },
            conexaoTransacao
        );

        if (!reservaAtualizada) {
            throw new Error(
                "Não foi possível concluir a reserva."
            );
        }

        await conexaoTransacao.commit();

    } catch (erro) {
        await conexaoTransacao.rollback();
        throw erro;

    } finally {
        conexaoTransacao.release();
    }

    // Emitir somente depois do COMMIT.
    emitirNotificacoes(notificacoesCriadas);

    return {
        pagamento_id: pagamentoId,
        pedido_id: pedidoId,
        transacao_id: String(pagamentoMP.id),
        status: statusFinal
    };
}


// ======================================================
// PROCESSAR NOTIFICAÇÃO WEBHOOK
// ======================================================

async function processarNotificacaoWebhook(dataId) {
    if (!dataId || !/^\d+$/.test(String(dataId))) {
        throw new Error("ID de pagamento inválido.");
    }

    const transacaoId = String(dataId);

    const pagamentoLocal =
        await pagamentoModel.buscarPorTransacao(transacaoId);

    let reserva =
        await pagamentoModel.buscarReservaPorTransacao(transacaoId);

    // Se o pagamento local existe, mas a reserva ainda não contém o ID,
    // procurar a reserva pelo pedido.
    if (pagamentoLocal && !reserva) {
        reserva = await pagamentoModel.buscarReservaPorPedidoId(
            pagamentoLocal.pedido_id
        );
    }

    if (!pagamentoLocal && !reserva) {
        throw new Error(
            "Não foi encontrado pagamento nem reserva para esta transação."
        );
    }

    let pedidoLocal = null;

    if (pagamentoLocal) {
        pedidoLocal = await pagamentoModel.buscarPorIdComPedido(
            pagamentoLocal.id
        );
    }

    const colaboradorId =
        pedidoLocal?.colaborador_id ||
        reserva?.colaborador_id;

    if (!colaboradorId) {
        throw new Error(
            "Não foi possível identificar o colaborador da transação."
        );
    }

    const accessToken = await gatewayServices.obterAccessToken(
        colaboradorId
    );

    if (!accessToken) {
        throw new Error(
            "Não foi possível obter o token do Mercado Pago."
        );
    }

    // Consultar a transação diretamente no Mercado Pago.
    const resposta = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(transacaoId)}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/json"
            }
        }
    );

    if (!resposta.ok) {
        const erroApi = await resposta.json().catch(() => ({}));

        console.error(
            "Erro na consulta ao Mercado Pago:",
            {
                status: resposta.status,
                mensagem: erroApi.message
            }
        );

        throw new Error(
            "Não foi possível consultar o pagamento no Mercado Pago."
        );
    }

    const pagamentoMP = await resposta.json();

    if (String(pagamentoMP.id) !== transacaoId) {
        throw new Error(
            "O ID retornado pelo Mercado Pago não corresponde à consulta."
        );
    }

    // Caso já exista pagamento local, validar seus dados.
    if (pagamentoLocal) {
        if (
            pagamentoMP.external_reference !==
                `storapp-pedido-${pagamentoLocal.pedido_id}` ||
            pagamentoMP.currency_id !== "BRL" ||
            Math.round(Number(pagamentoMP.transaction_amount) * 100) !==
                Math.round(Number(pagamentoLocal.valor) * 100)
        ) {
            throw new Error(
                "Os dados da transação não correspondem ao pagamento local."
            );
        }
    }

    // Sem reserva, o pagamento já está persistido.
    // Atualizar somente seu status.
    if (pagamentoLocal && !reserva) {
        const statusMapeados = {
            approved: "pago",
            pending: "pendente",
            in_process: "pendente",
            authorized: "pendente",
            rejected: "falhou",
            cancelled: "falhou",
            refunded: "estornado",
            charged_back: "estornado"
        };

        const novoStatus = statusMapeados[pagamentoMP.status];

        if (!novoStatus) {
            throw new Error(
                `Status do Mercado Pago não reconhecido: ${pagamentoMP.status}`
            );
        }

        let statusFinal = novoStatus;

        if (
            pagamentoLocal.status === "pago" &&
            ["pendente", "falhou"].includes(novoStatus)
        ) {
            statusFinal = "pago";
        }

        if (
            pagamentoLocal.status === "estornado" &&
            novoStatus !== "estornado"
        ) {
            statusFinal = "estornado";
        }

        const conexaoTransacao = await conexao.getConnection();

        let notificacoesCriadas = [];

        try {
            await conexaoTransacao.beginTransaction();

            await pagamentoModel.atualizarStatus(
                pagamentoLocal.id,
                statusFinal,
                pagamentoMP.date_approved
                    ? new Date(pagamentoMP.date_approved)
                    : null,
                conexaoTransacao
            );

            notificacoesCriadas = await notificarMudancaPagamento(
                pagamentoLocal.pedido_id,
                pagamentoLocal.id,
                pagamentoLocal.status,
                statusFinal,
                conexaoTransacao
            );

            await conexaoTransacao.commit();

        } catch (erro) {
            await conexaoTransacao.rollback();
            throw erro;

        } finally {
            conexaoTransacao.release();
        }

        // Emitir somente depois do COMMIT.
        emitirNotificacoes(notificacoesCriadas);

        return {
            sucesso: true,
            pagamento_id: pagamentoLocal.id,
            pedido_id: pagamentoLocal.pedido_id,
            transacao_id: transacaoId,
            status: statusFinal
        };
    }

    // Se há reserva, ela fornece os dados para persistência ou sincronização.
    const reservaParaPersistencia = pagamentoLocal
        ? {
            ...reserva,
            pedido_id: pagamentoLocal.pedido_id,
            idempotency_key: pagamentoLocal.idempotency_key,
            id_transacao: pagamentoLocal.id_transacao,
            valor_total: pagamentoLocal.valor
        }
        : reserva;

    const resultado = await persistirPagamentoGateway(
        pagamentoMP,
        reservaParaPersistencia
    );

    return {
        sucesso: true,
        ...resultado
    };
}


// ======================================================
// RECONCILIAR PAGAMENTOS PENDENTES
// ======================================================

async function reconciliarPagamentosPendentes() {
    const reservas =
        await pagamentoModel.buscarReservasParaReconciliacao(5, 50);

    const resultados = [];

    for (const reserva of reservas) {
        try {
            const accessToken = await gatewayServices.obterAccessToken(
                reserva.colaborador_id
            );

            if (!accessToken) {
                throw new Error(
                    "Token do colaborador indisponível."
                );
            }

            let pagamentoMP = null;

            // Caso já exista ID da transação na reserva,
            // consultar diretamente.
            if (reserva.id_transacao) {
                const resposta = await fetch(
                    `https://api.mercadopago.com/v1/payments/${encodeURIComponent(reserva.id_transacao)}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            Accept: "application/json"
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error(
                        "Não foi possível consultar a transação registrada."
                    );
                }

                pagamentoMP = await resposta.json();

            } else {
                // Se não temos o ID, pesquisar pela referência externa.
                const parametros = new URLSearchParams({
                    sort: "date_created",
                    criteria: "desc",
                    external_reference: `storapp-pedido-${reserva.pedido_id}`,
                    range: "date_created",
                    begin_date: "NOW-12MONTHS",
                    end_date: "NOW",
                    limit: "50",
                    offset: "0"
                });

                const resposta = await fetch(
                    `https://api.mercadopago.com/v1/payments/search?${parametros.toString()}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            Accept: "application/json"
                        }
                    }
                );

                if (!resposta.ok) {
                    throw new Error(
                        "Não foi possível pesquisar pagamentos no Mercado Pago."
                    );
                }

                const dadosBusca = await resposta.json();

                const dataReserva = new Date(
                    reserva.criado_em
                ).getTime();

                const candidatos = (dadosBusca.results || []).filter(
                    (pagamento) => {
                        const dataPagamento = new Date(
                            pagamento.date_created
                        ).getTime();

                        return (
                            pagamento.external_reference ===
                                `storapp-pedido-${reserva.pedido_id}` &&
                            Number.isFinite(dataPagamento) &&
                            Number.isFinite(dataReserva) &&
                            dataPagamento >= dataReserva - 120000 &&
                            pagamento.currency_id === "BRL" &&
                            Math.round(
                                Number(pagamento.transaction_amount) * 100
                            ) ===
                            Math.round(
                                Number(reserva.valor_total) * 100
                            )
                        );
                    }
                );

                // Não escolher automaticamente se houver
                // mais de uma cobrança compatível.
                if (candidatos.length > 1) {
                    throw new Error(
                        "Foram encontradas várias cobranças compatíveis. É necessária análise manual."
                    );
                }

                if (candidatos.length === 0) {
                    resultados.push({
                        pedido_id: reserva.pedido_id,
                        status: "aguardando",
                        mensagem: "Nenhuma cobrança correspondente encontrada."
                    });

                    continue;
                }

                pagamentoMP = candidatos[0];
            }

            // Confirmar que a cobrança encontrada corresponde
            // exatamente à reserva e persistir atomicamente.
            const resultado = await persistirPagamentoGateway(
                pagamentoMP,
                reserva
            );

            resultados.push({
                pedido_id: reserva.pedido_id,
                status: "reconciliado",
                pagamento_id: resultado.pagamento_id,
                transacao_id: resultado.transacao_id
            });

        } catch (erro) {
            console.error(
                `Erro ao reconciliar pedido ${reserva.pedido_id}:`,
                erro.message
            );

            resultados.push({
                pedido_id: reserva.pedido_id,
                status: "erro",
                mensagem: erro.message
            });
        }
    }

    return {
        sucesso: true,
        total_verificado: reservas.length,
        resultados
    };
}


// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    calcularComissao,
    criarPagamento,
    processarNotificacaoWebhook,
    reconciliarPagamentosPendentes
};
