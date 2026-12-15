
/* =====================================================
   STORAPP — FETCH DE ENDEREÇOS
===================================================== */

const enderecosFetch = (() => {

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
    // REQUISIÇÃO PADRÃO
    // ==================================================

    async function requisicao(endpoint, metodo = 'GET', dados = null) {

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

            resposta = await fetch(
                `${API_URL}${endpoint}`,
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

        } catch {

            resultado = {};

        }

        if (!resposta.ok) {

            if (resposta.status === 401) {
                throw new Error(
                    'Sua sessão expirou. Faça login novamente.'
                );
            }

            if (resposta.status === 403) {
                throw new Error(
                    'Você não possui permissão para realizar esta operação.'
                );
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
    // LISTAR ENDEREÇOS
    // ==================================================

    async function listarEnderecos() {

        return await requisicao(
            '/enderecos',
            'GET'
        );

    }

    // ==================================================
    // BUSCAR ENDEREÇO
    // ==================================================

    async function buscarEndereco(id) {

        validarId(id);

        return await requisicao(
            `/enderecos/${id}`,
            'GET'
        );

    }

    // ==================================================
    // CADASTRAR ENDEREÇO
    // ==================================================

    async function cadastrarEndereco(dados) {

        validarDados(dados);

        return await requisicao(
            '/enderecos',
            'POST',
            normalizarDados(dados)
        );

    }

    // ==================================================
    // ATUALIZAR ENDEREÇO
    // ==================================================

    async function atualizarEndereco(id, dados) {

        validarId(id);
        validarDados(dados);

        return await requisicao(
            `/enderecos/${id}`,
            'PUT',
            normalizarDados(dados)
        );

    }

    // ==================================================
    // DESATIVAR ENDEREÇO
    // ==================================================

    async function desativarEndereco(id) {

        validarId(id);

        return await requisicao(
            `/enderecos/${id}/desativar`,
            'PATCH'
        );

    }

    // ==================================================
    // VALIDAÇÕES
    // ==================================================

    function validarId(id) {

        const numero = Number(id);

        if (
            id === undefined ||
            id === null ||
            String(id).trim() === '' ||
            !Number.isSafeInteger(numero) ||
            numero <= 0
        ) {
            throw new Error('Identificador do endereço inválido.');
        }

    }

    function validarDados(dados) {

        if (!dados || typeof dados !== 'object') {
            throw new Error('Os dados do endereço são inválidos.');
        }

        const camposObrigatorios = [
            'cep',
            'rua',
            'numero',
            'cidade',
            'uf'
        ];

        for (const campo of camposObrigatorios) {

            if (
                dados[campo] === undefined ||
                dados[campo] === null ||
                String(dados[campo]).trim() === ''
            ) {
                throw new Error(
                    `O campo ${campo} é obrigatório.`
                );
            }

        }

    }

    // ==================================================
    // NORMALIZAÇÃO
    // ==================================================

    function normalizarDados(dados) {

        return {
            cep: String(dados.cep).replace(/\D/g, ''),
            rua: String(dados.rua).trim(),
            numero: String(dados.numero).trim(),
            complemento: String(dados.complemento || '').trim(),
            bairro: String(dados.bairro || '').trim(),
            cidade: String(dados.cidade).trim(),
            uf: String(dados.uf).trim().toUpperCase()
        };

    }

    // ==================================================
    // EXPORTAÇÃO
    // ==================================================

    return {
        obterSessao,
        listarEnderecos,
        buscarEndereco,
        cadastrarEndereco,
        atualizarEndereco,
        desativarEndereco
    };

})();

window.enderecosFetch = enderecosFetch;
