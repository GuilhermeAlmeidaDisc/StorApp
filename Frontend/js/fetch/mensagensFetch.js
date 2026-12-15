
(() => {

    // ======================================================
    // CONFIGURAÇÕES
    // ======================================================

    const API_URL =
        window.CONFIG?.API_URL || 'http://localhost:3000';

    // ======================================================
    // REQUISIÇÃO PADRÃO
    // ======================================================

    async function requisicaoMensagens(
        endpoint,
        metodo = 'GET',
        dados = null
    ) {

        // Verificar sessão
        const sessao = window.painelClienteFetch?.obterSessao();

        if (!sessao) {
            throw new Error('Sessão não encontrada.');
        }

        // Obter token
        const token =
            localStorage.getItem('token') ||
            sessionStorage.getItem('token');

        if (!token) {
            throw new Error('Token de autenticação não encontrado.');
        }

        const configuracao = {
            method: metodo,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        };

        if (dados !== null) {
            configuracao.body = JSON.stringify(dados);
        }

        let resposta;

        try {

            resposta = await fetch(
                `${API_URL}${endpoint}`,
                configuracao
            );

        } catch (erro) {

            throw new Error(
                'Não foi possível conectar ao servidor.'
            );
        }

        // Tratar resposta
        let resultado = null;

        try {

            const texto = await resposta.text();

            if (texto) {
                resultado = JSON.parse(texto);
            }

        } catch (erro) {

            throw new Error(
                'O servidor retornou uma resposta inválida.'
            );
        }

        if (!resposta.ok) {

            throw new Error(
                resultado?.mensagem ||
                'Não foi possível realizar a operação.'
            );
        }

        return resultado;
    }

    // ======================================================
    // LISTAR CONVERSAS
    // GET /mensagens
    // ======================================================

    async function buscarConversas() {

        return await requisicaoMensagens(
            '/mensagens',
            'GET'
        );
    }

    // ======================================================
    // CRIAR OU RECUPERAR CONVERSA DE UM PEDIDO
    // POST /mensagens/pedido/:pedidoId
    // ======================================================

    async function criarOuBuscarConversa(pedidoId) {

        if (
            !Number.isInteger(Number(pedidoId)) ||
            Number(pedidoId) <= 0
        ) {
            throw new Error('Identificador do pedido inválido.');
        }

        return await requisicaoMensagens(
            `/mensagens/pedido/${encodeURIComponent(pedidoId)}`,
            'POST'
        );
    }

    // ======================================================
    // ENVIAR MENSAGEM
    // POST /mensagens/enviar
    // ======================================================

    async function enviarMensagem(dados) {

        if (
            !dados ||
            typeof dados !== 'object' ||
            Array.isArray(dados)
        ) {
            throw new Error('Os dados da mensagem são inválidos.');
        }

        return await requisicaoMensagens(
            '/mensagens/enviar',
            'POST',
            dados
        );
    }

    // ======================================================
    // LISTAR MENSAGENS DE UMA CONVERSA
    // GET /mensagens/:conversaId/mensagens
    // ======================================================

    async function buscarMensagens(conversaId) {

        if (
            !Number.isInteger(Number(conversaId)) ||
            Number(conversaId) <= 0
        ) {
            throw new Error('Identificador da conversa inválido.');
        }

        return await requisicaoMensagens(
            `/mensagens/${encodeURIComponent(conversaId)}/mensagens`,
            'GET'
        );
    }

    // ======================================================
    // MARCAR MENSAGENS COMO LIDAS
    // PATCH /mensagens/:conversaId/lidas
    // ======================================================

    async function marcarMensagensComoLidas(conversaId) {

        if (
            !Number.isInteger(Number(conversaId)) ||
            Number(conversaId) <= 0
        ) {
            throw new Error('Identificador da conversa inválido.');
        }

        return await requisicaoMensagens(
            `/mensagens/${encodeURIComponent(conversaId)}/lidas`,
            'PATCH'
        );
    }

    // ======================================================
    // DISPONIBILIZAR API
    // ======================================================

    window.mensagensFetch = {
        buscarConversas,
        criarOuBuscarConversa,
        enviarMensagem,
        buscarMensagens,
        marcarMensagensComoLidas
    };

})();
