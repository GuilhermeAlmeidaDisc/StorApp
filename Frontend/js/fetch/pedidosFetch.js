// ================================================
// PEDIDOS FETCH
// Comunicação com a API de pedidos
// ================================================

(() => {

    const API_URL = window.CONFIG?.API_URL;
    
    // ============================================
    // REQUISIÇÃO PADRÃO
    // ============================================

    async function requisicaoPedidos(endpoint, metodo = 'GET', dados = null) {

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
                },
                body: dados ? JSON.stringify(dados) : undefined
            });

        } catch (erro) {

            throw new Error('Não foi possível conectar ao servidor.');

        }

        let respostaDados;

        try {

            respostaDados = await resposta.json();

        } catch (erro) {

            throw new Error('O servidor retornou uma resposta inválida.');

        }

        if (!resposta.ok) {

            throw new Error(
                respostaDados.mensagem || 'Não foi possível realizar a operação.'
            );

        }

        return respostaDados;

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

    async function avaliarPedido(pedidoId, nota, comentario = '') {
        return await requisicaoPedidos('/avaliacoes', 'POST', {
            pedido_id: Number(pedidoId),
            nota: Number(nota),
            comentario
        });
    }

    async function buscarAvaliacoesColaborador(colaboradorId) {
        return await requisicaoPedidos(
            `/avaliacoes/colaborador/${encodeURIComponent(colaboradorId)}`
        );
    }

    async function buscarFavoritos() {
        return await requisicaoPedidos('/favoritos');
    }

    async function adicionarFavorito(colaboradorId) {
        return await requisicaoPedidos(
            `/favoritos/${encodeURIComponent(colaboradorId)}`,
            'POST'
        );
    }

    // ============================================
    // DISPONIBILIZAR FUNÇÕES
    // ============================================

    window.pedidosFetch = {
        buscarPedidos,
        buscarPedido,
        cancelarPedido,
        avaliarPedido,
        buscarAvaliacoesColaborador,
        buscarFavoritos,
        adicionarFavorito
    };

})();