
(() => {
    const API = window.CONFIG?.API_URL || 'http://localhost:3000';

    async function requisicao(endpoint) {
        const resposta = await fetch(`${API}/avaliacoes${endpoint}`);
        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(dados.mensagem || dados.erro || 'Não foi possível carregar as avaliações.');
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

    window.avaliacoesColaboradorFetch = {
        listar: id => requisicao(`/colaborador/${validarId(id)}`)
    };
})();
