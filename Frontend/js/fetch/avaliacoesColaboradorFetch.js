
(() => {
    const API_URL = window.CONFIG?.API_URL;

    if (!API_URL) {
        throw new Error('URL da API não configurada. Verifique o config.js.');
    }

    async function requisicao(endpoint) {
        let resposta;

        try {
            resposta = await fetch(`${API_URL}/avaliacoes${endpoint}`);
        } catch (erro) {
            throw new Error('Não foi possível conectar ao servidor.');
        }

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem ||
                dados.erro ||
                'Não foi possível carregar as avaliações.'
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

    window.avaliacoesColaboradorFetch = {
        listar: id => requisicao(`/colaborador/${validarId(id)}`)
    };
})();
