
(() => {
    'use strict';

    const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

    function obterToken() {
        return (
            localStorage.getItem('token') ||
            sessionStorage.getItem('token')
        );
    }

    function obterCabecalhos() {
        const token = obterToken();

        if (!token) {
            throw new Error('Sua sessão expirou. Faça login novamente.');
        }

        return {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        };
    }

    async function requisicao(endpoint, opcoes = {}) {
        const resposta = await fetch(`${API_URL}${endpoint}`, {
            ...opcoes,
            headers: {
                ...obterCabecalhos(),
                ...(opcoes.headers || {})
            }
        });

        let dados = {};

        try {
            dados = await resposta.json();
        } catch {
            dados = {};
        }

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem ||
                dados.erro ||
                'Não foi possível concluir a solicitação.'
            );
        }

        return dados;
    }

    // =========================================
    // LISTAR SOLICITAÇÕES
    // =========================================

    async function buscarPedidos() {
        return requisicao('/pedidos/colaborador', {
            method: 'GET'
        });
    }

    // =========================================
    // BUSCAR DETALHES DE UM PEDIDO
    // =========================================

    async function buscarPedido(id) {
        if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
            throw new Error('Identificador do pedido inválido.');
        }

        return requisicao(`/pedidos/colaborador/${Number(id)}`, {
            method: 'GET'
        });
    }

    // =========================================
    // ACEITAR PEDIDO
    // =========================================

    async function aceitarPedido(id, dados = {}) {
        const numero = Number(id);

        if (!Number.isSafeInteger(numero) || numero <= 0) {
            throw new Error('Identificador do pedido inválido.');
        }

        if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
            throw new Error('Dados de aceitação inválidos.');
        }

        return requisicao(`/pedidos/${numero}/aceitar`, {
            method: 'PATCH',
            body: JSON.stringify(dados)
        });
    }

    // =========================================
    // RECUSAR PEDIDO
    // =========================================

    async function recusarPedido(id) {
        return alterarStatus(id, 'recusar');
    }

    // =========================================
    // INICIAR ATENDIMENTO
    // =========================================

    async function iniciarPedido(id) {
        return alterarStatus(id, 'iniciar');
    }

    // =========================================
    // CONCLUIR ATENDIMENTO
    // =========================================

    async function concluirPedido(id) {
        return alterarStatus(id, 'concluir');
    }

    // =========================================
    // FUNÇÃO INTERNA PARA ALTERAÇÃO DE STATUS
    // =========================================

    async function alterarStatus(id, acao) {
        const numero = Number(id);

        if (
            !Number.isSafeInteger(numero) ||
            numero <= 0
        ) {
            throw new Error('Identificador do pedido inválido.');
        }

        const acoesPermitidas = [
            'aceitar',
            'recusar',
            'iniciar',
            'concluir'
        ];

        if (!acoesPermitidas.includes(acao)) {
            throw new Error('Ação de pedido inválida.');
        }

        return requisicao(`/pedidos/${numero}/${acao}`, {
            method: 'PATCH'
        });
    }

    // =========================================
    // HISTÓRICO DO PEDIDO
    // =========================================

    async function buscarHistorico(id) {
        const numero = Number(id);

        if (
            !Number.isSafeInteger(numero) ||
            numero <= 0
        ) {
            throw new Error('Identificador do pedido inválido.');
        }

        return requisicao(`/pedidos/${numero}/historico`, {
            method: 'GET'
        });
    }

    // =========================================
    // EXPORTAÇÃO
    // =========================================

    window.pedidosColaboradorFetch = {
        buscarPedidos,
        buscarPedido,
        aceitarPedido,
        recusarPedido,
        iniciarPedido,
        concluirPedido,
        buscarHistorico
    };

})();
