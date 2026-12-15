
const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

// ======================================================
// REQUISIÇÃO AUTENTICADA
// ======================================================

async function requisicaoFavoritos(endpoint, metodo = 'GET') {
    const sessao = window.painelClienteFetch?.obterSessao();

    if (!sessao) {
        throw new Error('Sessão não encontrada.');
    }

    const token = localStorage.getItem('token') ||
        sessionStorage.getItem('token');

    if (!token) {
        throw new Error('Token de autenticação não encontrado.');
    }

    let resposta;

    try {
        resposta = await fetch(`${API_URL}${endpoint}`, {
            method: metodo,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

    } catch (erro) {
        throw new Error('Não foi possível conectar ao servidor.');
    }

    let dados;

    try {
        dados = await resposta.json();
    } catch {
        throw new Error('O servidor retornou uma resposta inválida.');
    }

    if (!resposta.ok) {
        throw new Error(
            dados.mensagem || 'Não foi possível realizar a operação.'
        );
    }

    return dados;
}

// ======================================================
// LISTAR FAVORITOS
// ======================================================

async function buscarFavoritos() {
    return await requisicaoFavoritos('/favoritos');
}

// ======================================================
// REMOVER FAVORITO
// ======================================================

async function removerFavorito(colaboradorId) {
    if (
        !Number.isInteger(Number(colaboradorId)) ||
        Number(colaboradorId) <= 0
    ) {
        throw new Error('Identificador do profissional inválido.');
    }

    return await requisicaoFavoritos(
        `/favoritos/${encodeURIComponent(colaboradorId)}`,
        'DELETE'
    );
}

// ======================================================
// EXPORTAÇÃO
// ======================================================

window.favoritosFetch = {
    buscarFavoritos,
    removerFavorito
};
