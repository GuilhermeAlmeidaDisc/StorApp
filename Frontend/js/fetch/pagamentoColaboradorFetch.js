
(() => {
    'use strict';

    const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

    function obterToken() {
        return localStorage.getItem('token') ||
            sessionStorage.getItem('token');
    }

    function obterSessao() {
        const usuario = localStorage.getItem('usuario') ||
            sessionStorage.getItem('usuario');

        if (!obterToken() || !usuario) return null;

        try {
            const dados = JSON.parse(usuario);
            return dados.tipo === 'colaborador' ? dados : null;
        } catch {
            return null;
        }
    }

    async function requisicao(endpoint, opcoes = {}) {
        const token = obterToken();

        if (!token) {
            throw new Error('Sessão não encontrada. Faça login novamente.');
        }

        const resposta = await fetch(`${API_URL}${endpoint}`, {
            ...opcoes,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                ...opcoes.headers
            },
            body: opcoes.body ? JSON.stringify(opcoes.body) : undefined
        });

        const texto = await resposta.text();
        let dados = {};

        try {
            dados = texto ? JSON.parse(texto) : {};
        } catch {
            throw new Error('Resposta inválida do servidor.');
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

    async function buscarFinanceiro() {
        return requisicao('/pagamentos/colaborador');
    }

    window.pagamentoColaboradorFetch = {
        obterSessao,
        buscarFinanceiro
    };
})();
