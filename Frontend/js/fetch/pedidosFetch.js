// ================================================
// PEDIDOS FETCH
// Comunicação com a API de pedidos
// ================================================

(() => {

    const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

    // ============================================
    // REQUISIÇÃO PADRÃO
    // ============================================

    async function requisicaoPedidos(endpoint, metodo = 'GET') {

        const sessao = window.painelClienteFetch?.obterSessao();

        if (!sessao) {
            throw new Error('Sessão não encontrada.');
        }

        const token =
            localStorage.getItem('token') ||
            sessionStorage.getItem('token');

        if (!token) {
            throw new Error('Token de autenticação não encontrado.');
        }

        let resposta;

        try {

            resposta = await fetch(`${API_URL}${endpoint}`, {
                method: metodo,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

        } catch (erro) {

            throw new Error('Não foi possível conectar ao servidor.');

        }

        let dados;

        try {

            dados = await resposta.json();

        } catch (erro) {

            throw new Error('O servidor retornou uma resposta inválida.');

        }

        if (!resposta.ok) {

            throw new Error(
                dados.mensagem || 'Não foi possível realizar a operação.'
            );

        }

        return dados;

    }

    // ============================================
    // BUSCAR PEDIDOS DO CLIENTE
    // ============================================

    async function buscarPedidos() {

        return await requisicaoPedidos('/pedidos/cliente');

    }

    // ============================================
    // BUSCAR DETALHES DE UM PEDIDO
    // ============================================

    async function buscarPedido(id) {

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            throw new Error('Identificador do pedido inválido.');
        }

        return await requisicaoPedidos(
            `/pedidos/cliente/${encodeURIComponent(id)}`
        );

    }

    // ============================================
    // CANCELAR PEDIDO
    // ============================================

    async function cancelarPedido(id) {

        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            throw new Error('Identificador do pedido inválido.');
        }

        return await requisicaoPedidos(
            `/pedidos/${encodeURIComponent(id)}/cancelar`,
            'PATCH'
        );

    }

    // ============================================
    // DISPONIBILIZAR FUNÇÕES
    // ============================================

    window.pedidosFetch = {
        buscarPedidos,
        buscarPedido,
        cancelarPedido
    };

})();