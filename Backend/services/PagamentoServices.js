
const { conexao } = require('../connection/db.js');
const gatewayServices = require('./gatewayServices.js');

async function processarNotificacaoWebhook(dataId) {
    if (!dataId || !/^\d+$/.test(String(dataId))) {
        throw new Error('ID de pagamento inválido.');
    }

    // 1. Buscar pagamento e colaborador responsável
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

    // 2. Obter Access Token válido da conta do colaborador
    // Esta função deverá descriptografar o token e renová-lo
    // quando necessário.
    const accessToken = await gatewayServices.obterAccessToken(
        pagamentoLocal.colaborador_id
    );

    if (!accessToken) {
        throw new Error('Não foi possível obter o token do Mercado Pago.');
    }

    // 3. Consultar o pagamento diretamente no Mercado Pago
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

        throw new Error('Não foi possível consultar o pagamento no Mercado Pago.');
    }

    const pagamentoMP = await resposta.json();

    // 4. Conferir se o pagamento retornado é o esperado
    if (String(pagamentoMP.id) !== String(dataId)) {
        throw new Error('O ID retornado pelo Mercado Pago não corresponde à consulta.');
    }

    // 5. Conferir o valor recebido
    const valorLocal = Number(pagamentoLocal.valor);
    const valorMercadoPago = Number(pagamentoMP.transaction_amount);

    if (
        !Number.isFinite(valorLocal) ||
        !Number.isFinite(valorMercadoPago) ||
        Math.abs(valorLocal - valorMercadoPago) > 0.01
    ) {
        throw new Error('O valor do pagamento não corresponde ao valor do pedido.');
    }

    // 6. Traduzir o status do Mercado Pago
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

    // 7. Atualizar o banco com transação
    const conexaoTransacao = await conexao.getConnection();

    try {
        await conexaoTransacao.beginTransaction();

        const [pagamentosBloqueados] = await conexaoTransacao.execute(
            `SELECT id, status
             FROM pagamentos
             WHERE id = ?
             FOR UPDATE`,
            [pagamentoLocal.id]
        );

        if (pagamentosBloqueados.length === 0) {
            throw new Error('Pagamento não encontrado durante a atualização.');
        }

        const statusAtual = pagamentosBloqueados[0].status;

        // Não permitir que uma notificação antiga reverta
        // um pagamento já aprovado ou estornado.
        let statusFinal = novoStatus;

        if (
            statusAtual === 'pago' &&
            ['pendente', 'falhou'].includes(novoStatus)
        ) {
            statusFinal = statusAtual;
        }

        if (statusAtual === 'estornado' && novoStatus !== 'estornado') {
            statusFinal = statusAtual;
        }

        // Atualizar somente se houve mudança
        if (statusAtual !== statusFinal) {
            await conexaoTransacao.execute(
                `UPDATE pagamentos
                 SET status = ?,
                     pago_em = CASE
                         WHEN ? = 'pago' THEN COALESCE(pago_em, ?)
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
    processarNotificacaoWebhook
};
