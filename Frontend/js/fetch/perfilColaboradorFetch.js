
(() => {
    'use strict';

    const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

    // SESSÃO

    function obterToken() {
        return localStorage.getItem('token') ||
            sessionStorage.getItem('token');
    }

    function obterSessao() {
        const token = obterToken();
        const usuarioArmazenado = localStorage.getItem('usuario') ||
            sessionStorage.getItem('usuario');

        if (!token || !usuarioArmazenado) return null;

        try {
            const usuario = JSON.parse(usuarioArmazenado);

            if (usuario.tipo !== 'colaborador') return null;

            return { token, usuario };
        } catch {
            return null;
        }
    }

    // REQUISIÇÕES

    async function requisicao(endpoint, opcoes = {}) {
        const token = obterToken();

        if (!token) {
            throw new Error('Sessão não encontrada. Faça login novamente.');
        }

        const configuracao = {
            method: opcoes.method || 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        };

        if (opcoes.body !== undefined) {
            configuracao.body = JSON.stringify(opcoes.body);
        }

        const resposta = await fetch(`${API_URL}${endpoint}`, configuracao);
        const texto = await resposta.text();

        let dados = {};

        if (texto) {
            try {
                dados = JSON.parse(texto);
            } catch {
                dados = { mensagem: texto };
            }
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

    // PERFIL

    async function buscarPerfil() {
        return requisicao('/usuarios/perfil');
    }

    async function atualizarPerfil(dados) {
        return requisicao('/usuarios/perfil', {
            method: 'PUT',
            body: dados
        });
    }

    // API PÚBLICA

    window.perfilColaboradorFetch = {
        obterSessao,
        buscarPerfil,
        atualizarPerfil
    };
})();
