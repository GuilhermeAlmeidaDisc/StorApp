
(() => {
    "use strict";

    const API_URL = window.CONFIG?.API_URL;

    async function requisicao(endpoint, metodo = "GET", dados = null) {
        const sessao = window.painelColaboradorFetch?.obterSessao();

        if (!sessao) throw new Error("Sessão não encontrada.");
        if (sessao.tipo && sessao.tipo !== "colaborador") {
            throw new Error("Acesso permitido apenas para colaboradores.");
        }
        if (!API_URL) throw new Error("URL da API não configurada.");

        const token = localStorage.getItem("token") ||
            sessionStorage.getItem("token");

        if (!token) throw new Error("Token de autenticação não encontrado.");

        const configuracao = {
            method: metodo,
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        };

        if (dados !== null) configuracao.body = JSON.stringify(dados);

        let resposta;

        try {
            resposta = await fetch(`${API_URL}${endpoint}`, configuracao);
        } catch {
            throw new Error("Não foi possível conectar ao servidor.");
        }

        let resultado;

        try {
            const texto = await resposta.text();
            resultado = texto ? JSON.parse(texto) : null;
        } catch {
            throw new Error("O servidor retornou uma resposta inválida.");
        }

        if (!resposta.ok) {
            throw new Error(
                resultado?.mensagem || "Não foi possível realizar a operação."
            );
        }

        return resultado;
    }

    function validarId(id, descricao) {
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            throw new Error(`Identificador ${descricao} inválido.`);
        }
    }

    async function buscarConversas() {
        return requisicao("/mensagens");
    }

    async function criarOuBuscarConversa(pedidoId) {
        validarId(pedidoId, "do pedido");
        return requisicao(`/mensagens/pedido/${encodeURIComponent(pedidoId)}`, "POST");
    }

    async function enviarMensagem(dados) {
        if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
            throw new Error("Os dados da mensagem são inválidos.");
        }

        return requisicao("/mensagens/enviar", "POST", dados);
    }

    async function buscarMensagens(conversaId) {
        validarId(conversaId, "da conversa");
        return requisicao(`/mensagens/${encodeURIComponent(conversaId)}/mensagens`);
    }

    async function marcarMensagensComoLidas(conversaId) {
        validarId(conversaId, "da conversa");
        return requisicao(
            `/mensagens/${encodeURIComponent(conversaId)}/lidas`,
            "PATCH"
        );
    }

    window.mensagensColaboradorFetch = {
        buscarConversas,
        criarOuBuscarConversa,
        enviarMensagem,
        buscarMensagens,
        marcarMensagensComoLidas
    };
})();
