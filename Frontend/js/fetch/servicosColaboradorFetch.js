
(() => {
    const API = window.CONFIG?.API_URL || 'http://localhost:3000';

    function obterToken() {
        return localStorage.getItem('token') || sessionStorage.getItem('token');
    }

    async function requisicao(endpoint, opcoes = {}) {
        const token = obterToken();
        if (!token) throw new Error('Sessão não encontrada. Faça login novamente.');

        const resposta = await fetch(`${API}/servicos${endpoint}`, {
            ...opcoes,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                ...opcoes.headers
            }
        });

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(dados.mensagem || dados.erro || 'Não foi possível concluir a operação.');
        }

        return dados;
    }

    function validarId(id) {
        const numero = Number(id);
        if (!Number.isSafeInteger(numero) || numero <= 0) {
            throw new Error('ID do serviço inválido.');
        }
        return numero;
    }

    window.servicosColaboradorFetch = {
        listar: () => requisicao('/meus'),

        buscar: id => requisicao(`/meus/${validarId(id)}`),

        cadastrar: dados => requisicao('/', {
            method: 'POST',
            body: JSON.stringify(dados)
        }),

        atualizar: (id, dados) => requisicao(`/${validarId(id)}`, {
            method: 'PUT',
            body: JSON.stringify(dados)
        }),

        desativar: id => requisicao(`/${validarId(id)}/desativar`, {
            method: 'PATCH'
        })
    };
})();
