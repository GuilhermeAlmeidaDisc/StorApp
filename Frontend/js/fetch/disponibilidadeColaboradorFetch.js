
(() => {
    const API_URL = window.CONFIG?.API_URL;
    const DIAS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];

    if (!API_URL) {
        throw new Error('URL da API não configurada. Verifique o config.js.');
    }

    function obterToken() {
        return localStorage.getItem('token') || sessionStorage.getItem('token');
    }

    async function requisicao(endpoint, opcoes = {}) {
        const token = obterToken();

        if (!token) {
            throw new Error('Sessão não encontrada. Faça login novamente.');
        }

        let resposta;

        try {
            resposta = await fetch(`${API_URL}/disponibilidade${endpoint}`, {
                ...opcoes,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    ...opcoes.headers
                }
            });
        } catch (erro) {
            throw new Error('Não foi possível conectar ao servidor.');
        }

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem ||
                dados.erro ||
                'Não foi possível concluir a operação.'
            );
        }

        return dados;
    }

    function validarId(id) {
        const numero = Number(id);

        if (!Number.isSafeInteger(numero) || numero <= 0) {
            throw new Error('ID do colaborador inválido.');
        }

        return numero;
    }

    function validarDia(dia) {
        if (!DIAS.includes(dia)) {
            throw new Error('Dia da semana inválido.');
        }

        return dia;
    }

    window.disponibilidadeColaboradorFetch = {
        listar: id => requisicao(`/colaborador/${validarId(id)}`),

        buscarDia: (id, dia) =>
            requisicao(`/colaborador/${validarId(id)}/${validarDia(dia)}`),

        atualizar: dados => {
            if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
                throw new Error('Dados de disponibilidade inválidos.');
            }

            return requisicao('/minhas', {
                method: 'PUT',
                body: JSON.stringify(dados)
            });
        }
    };
})();
