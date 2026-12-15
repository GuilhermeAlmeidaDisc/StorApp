
/* =====================================================
   STORAPP — FETCH DO PERFIL DO CLIENTE
===================================================== */

const perfilClienteFetch = (() => {

    const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

    // ==================================================
    // OBTER SESSÃO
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

    // ==================================================
    // OBTER TOKEN
    // ==================================================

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
    // REQUISIÇÃO PADRÃO
    // ==================================================

    async function requisicaoPerfil(endpoint, metodo = 'GET', dados = null) {

        const token = obterToken();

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
            resposta = await fetch(`${API_URL}${endpoint}`, configuracao);
        } catch (erro) {
            throw new Error(
                'Não foi possível conectar ao servidor. Verifique sua conexão.'
            );
        }

        let resultado = {};

        try {
            resultado = await resposta.json();
        } catch {
            resultado = {};
        }

        if (!resposta.ok) {

            if (resposta.status === 401) {
                throw new Error('Sua sessão expirou. Faça login novamente.');
            }

            throw new Error(
                resultado.mensagem ||
                resultado.erro ||
                'Não foi possível realizar a operação.'
            );
        }

        return resultado;
    }

    // ==================================================
    // BUSCAR PERFIL
    // ==================================================

    async function buscarPerfil() {

        return await requisicaoPerfil(
            '/usuarios/perfil',
            'GET'
        );
    }

    // ==================================================
    // ATUALIZAR PERFIL
    // ==================================================

    async function atualizarPerfil(dados) {

        return await requisicaoPerfil(
            '/usuarios/perfil',
            'PUT',
            dados
        );
    }

    // ==================================================
    // API PÚBLICA
    // ==================================================

    return {
        obterSessao,
        buscarPerfil,
        atualizarPerfil
    };

})();

window.perfilClienteFetch = perfilClienteFetch;
