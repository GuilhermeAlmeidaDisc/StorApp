
(() => {

    'use strict';

    // =========================================
    // CONFIGURAÇÕES
    // =========================================

    const API_URL = window.CONFIG?.API_URL;


    // =========================================
    // SESSÃO
    // =========================================

    function obterToken() {
        return (
            localStorage.getItem('token') ||
            sessionStorage.getItem('token')
        );
    }

    function obterUsuarioArmazenado() {
        const usuario =
            localStorage.getItem('usuario') ||
            sessionStorage.getItem('usuario');

        if (!usuario) {
            return null;
        }

        try {
            return JSON.parse(usuario);
        } catch {
            return null;
        }
    }

    function obterSessao() {
        const token = obterToken();
        const usuario = obterUsuarioArmazenado();

        if (!token || !usuario) {
            return null;
        }

        if (usuario.tipo !== 'colaborador') {
            return null;
        }

        return {
            token,
            usuario
        };
    }


    // =========================================
    // REQUISIÇÕES
    // =========================================

    async function requisicao(endpoint, opcoes = {}) {

        const token = obterToken();

        if (!token) {
            throw new Error('Sessão não encontrada. Faça login novamente.');
        }

        const configuracao = {
            method: opcoes.method || 'GET',

            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                ...opcoes.headers
            }
        };

        if (opcoes.body !== undefined) {
            configuracao.body = JSON.stringify(opcoes.body);
        }

        const resposta = await fetch(
            `${API_URL}${endpoint}`,
            configuracao
        );

        let dados = {};

        const texto = await resposta.text();

        if (texto) {
            try {
                dados = JSON.parse(texto);
            } catch {
                dados = {
                    mensagem: texto
                };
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


    // =========================================
    // PERFIL DO COLABORADOR
    // =========================================

    async function buscarPerfilColaborador() {
        return await requisicao('/usuarios/perfil');
    }

    async function carregarNomeColaborador() {
        const sidebar = document.getElementById('nomeColaboradorSidebar');
        const cabecalho = document.getElementById('nomeColaboradorHeader');

        try {
            const resposta = await buscarPerfilColaborador();
            const perfil = resposta.usuario || resposta.perfil || resposta;
            const nome = String(perfil.nome || perfil.nome_completo || '').trim();

            [sidebar, cabecalho].forEach(elemento => {
                if (elemento) elemento.textContent = nome || 'Colaborador';
            });

            return perfil;
        } catch (erro) {
            [sidebar, cabecalho].forEach(elemento => {
                if (elemento) elemento.textContent = 'Colaborador';
            });
            console.error('Não foi possível carregar o nome do colaborador:', erro);
            return null;
        }
    }


    // =========================================
    // SOLICITAÇÕES E PEDIDOS
    // =========================================

    async function buscarPedidosColaborador() {
        return await requisicao('/pedidos/colaborador');
    }


    // =========================================
    // NOTIFICAÇÕES
    // =========================================

    async function buscarNotificacoesColaborador() {
        return await requisicao('/notificacoes');
    }

    async function contarNotificacoesNaoLidas() {
        return await requisicao('/notificacoes/nao-lidas');
    }

    async function marcarTodasNotificacoesComoLidas() {
        return await requisicao(
            '/notificacoes/marcar-todas-lidas',
            {
                method: 'PATCH'
            }
        );
    }

    async function marcarNotificacaoComoLida(id) {

        if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
            throw new Error('ID da notificação inválido.');
        }

        return await requisicao(
            `/notificacoes/${Number(id)}/lida`,
            {
                method: 'PATCH'
            }
        );
    }

    async function excluirNotificacao(id) {

        if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
            throw new Error('ID da notificação inválido.');
        }

        return await requisicao(
            `/notificacoes/${Number(id)}`,
            {
                method: 'DELETE'
            }
        );
    }


    // =========================================
    // ENCERRAR SESSÃO
    // =========================================

    function encerrarSessao() {

        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');

        window.location.href = 'login.html';
    }


    // =========================================
    // API PÚBLICA
    // =========================================

    window.painelColaboradorFetch = {

        obterSessao,

        buscarPerfilColaborador,
        carregarNomeColaborador,

        buscarPedidosColaborador,

        buscarNotificacoesColaborador,
        contarNotificacoesNaoLidas,
        marcarTodasNotificacoesComoLidas,
        marcarNotificacaoComoLida,
        excluirNotificacao,

        encerrarSessao
    };

})();
