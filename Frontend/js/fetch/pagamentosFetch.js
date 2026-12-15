
const pagamentosFetch = (() => {

    // ==================================================
    // CONFIGURAÇÕES
    // ==================================================

    const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

    // ==================================================
    // SESSÃO
    // ==================================================

    function obterSessao() {

        if (window.painelClienteFetch?.obterSessao) {
            return window.painelClienteFetch.obterSessao();
        }

        const token =
            localStorage.getItem('token') ||
            sessionStorage.getItem('token');

        if (!token) {
            throw new Error('Sessão não encontrada. Faça login novamente.');
        }

        return { token };
    }

    function obterToken() {

        const sessao = obterSessao();

        const token =
            sessao?.token ||
            localStorage.getItem('token') ||
            sessionStorage.getItem('token');

        if (!token) {
            throw new Error('Sessão expirada. Faça login novamente.');
        }

        return token;
    }

    // ==================================================
    // VALIDAÇÕES
    // ==================================================

    function validarIdPedido(pedidoId) {

        const id = Number(pedidoId);

        if (
            !Number.isSafeInteger(id) ||
            id <= 0
        ) {
            throw new Error('Pedido inválido.');
        }

        return id;
    }

    function validarDadosPagamento(dados) {

        if (
            !dados ||
            typeof dados !== 'object' ||
            Array.isArray(dados)
        ) {
            throw new Error('Dados do pagamento inválidos.');
        }

        const {
            pedido_id,
            metodo,
            idempotency_key,
            payer
        } = dados;

        validarIdPedido(pedido_id);

        if (!['pix', 'cartao_credito'].includes(metodo)) {
            throw new Error('Método de pagamento inválido.');
        }

        if (
            typeof idempotency_key !== 'string' ||
            idempotency_key.trim().length < 10 ||
            idempotency_key.trim().length > 64
        ) {
            throw new Error('Chave de idempotência inválida.');
        }

        if (
            !payer ||
            typeof payer.email !== 'string' ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payer.email)
        ) {
            throw new Error('Informe um e-mail válido para o pagamento.');
        }

        if (metodo === 'cartao_credito') {

            if (
                typeof dados.token !== 'string' ||
                !dados.token.trim()
            ) {
                throw new Error('Token do cartão não informado.');
            }

            if (
                typeof dados.payment_method_id !== 'string' ||
                !dados.payment_method_id.trim()
            ) {
                throw new Error('Bandeira ou método do cartão não informado.');
            }

            if (
                !Number.isSafeInteger(Number(dados.installments)) ||
                Number(dados.installments) < 1
            ) {
                throw new Error('Quantidade de parcelas inválida.');
            }

            if (
                !payer.identification ||
                !payer.identification.type ||
                !payer.identification.number
            ) {
                throw new Error('Informe o documento do pagador.');
            }
        }

    }

    // ==================================================
    // REQUISIÇÃO HTTP
    // ==================================================

    async function requisicao(endpoint, metodo = 'GET', dados = null) {

        const token = obterToken();

        const configuracao = {
            method: metodo,
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        };

        if (dados !== null) {
            configuracao.body = JSON.stringify(dados);
        }

        let resposta;

        try {

            resposta = await fetch(
                `${API_URL.replace(/\/$/, '')}${endpoint}`,
                configuracao
            );

        } catch (erro) {

            throw new Error(
                'Não foi possível conectar ao servidor. Verifique sua conexão.'
            );

        }

        let resultado = {};

        try {
            resultado = await resposta.json();
        } catch (erro) {
            resultado = {};
        }

        if (!resposta.ok) {

            if (resposta.status === 401) {
                throw new Error('Sua sessão expirou. Faça login novamente.');
            }

            if (resposta.status === 403) {
                throw new Error('Você não possui permissão para realizar esta operação.');
            }

            throw new Error(
                resultado.mensagem ||
                resultado.erro ||
                'Não foi possível processar o pagamento.'
            );

        }

        return resultado;
    }

    // ==================================================
    // CRIAR PAGAMENTO
    // ==================================================

    async function criarPagamento(dados) {

        validarDadosPagamento(dados);

        const payload = {
            pedido_id: Number(dados.pedido_id),
            metodo: dados.metodo,
            idempotency_key: dados.idempotency_key.trim(),
            payer: {
                email: dados.payer.email.trim()
            }
        };

        if (dados.payer.identification) {
            payload.payer.identification = {
                type: dados.payer.identification.type,
                number: String(dados.payer.identification.number)
            };
        }

        if (dados.payer.first_name) {
            payload.payer.first_name = dados.payer.first_name.trim();
        }

        if (dados.payer.last_name) {
            payload.payer.last_name = dados.payer.last_name.trim();
        }

        if (dados.metodo === 'cartao_credito') {
            payload.token = dados.token;
            payload.payment_method_id = dados.payment_method_id;
            payload.installments = Number(dados.installments);

            if (dados.issuer_id) {
                payload.issuer_id = String(dados.issuer_id);
            }
        }

        return await requisicao('/', 'POST', payload);
    }

    // ==================================================
    // EXPORTAÇÕES
    // ==================================================

    return {
        obterSessao,
        criarPagamento
    };

})();

window.pagamentosFetch = pagamentosFetch;
