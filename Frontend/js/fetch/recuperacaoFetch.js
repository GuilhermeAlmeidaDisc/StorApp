
const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

// ======================================================
// FUNÇÃO PADRÃO DE REQUISIÇÃO
// ======================================================

async function requisicaoAutenticacao(endpoint, dados) {

    let resposta;

    try {

        resposta = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(dados)
        });

    } catch (erro) {

        throw new Error(
            'Não foi possível conectar ao servidor. Verifique sua conexão.'
        );

    }

    let resultado;

    try {

        resultado = await resposta.json();

    } catch (erro) {

        throw new Error(
            'O servidor retornou uma resposta inválida.'
        );

    }

    if (!resposta.ok) {

        throw new Error(
            resultado.mensagem ||
            'Não foi possível realizar a operação.'
        );

    }

    return resultado;
}

// ======================================================
// LOGIN
// ======================================================

async function loginUsuario(dados) {

    return await requisicaoAutenticacao(
        '/usuarios/login',
        dados
    );

}

// ======================================================
// CADASTRO
// ======================================================

async function cadastrarUsuario(dados) {

    return await requisicaoAutenticacao(
        '/usuarios/cadastro',
        dados
    );

}

// ======================================================
// SOLICITAR RECUPERAÇÃO DE SENHA
// ======================================================

async function solicitarRecuperacaoSenha(email) {

    return await requisicaoAutenticacao(
        '/usuarios/recuperar-senha',
        {
            email
        }
    );

}

// ======================================================
// REDEFINIR SENHA
// ======================================================

async function redefinirSenha(dados) {

    return await requisicaoAutenticacao(
        '/usuarios/redefinir-senha',
        {
            email: dados.email,
            codigo: dados.codigo,
            novaSenha: dados.novaSenha,
            confirmarSenha: dados.confirmarSenha
        }
    );

}

// ======================================================
// DISPONIBILIZAR FUNÇÕES
// ======================================================

window.autenticacaoFetch = {
    loginUsuario,
    cadastrarUsuario,
    solicitarRecuperacaoSenha,
    redefinirSenha
};
