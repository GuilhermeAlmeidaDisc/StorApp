
const API_URL = window.CONFIG?.API_URL;

if (!API_URL) {
    throw new Error('URL da API não configurada. Verifique o config.js.');
}

// ======================================================
// FUNÇÃO AUXILIAR PARA REQUISIÇÕES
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

    // ==================================================
    // TRATAR RESPOSTA DO SERVIDOR
    // ==================================================

    let resultado;

    try {

        const textoResposta = await resposta.text();

        resultado = textoResposta
            ? JSON.parse(textoResposta)
            : {};

    } catch (erro) {

        throw new Error(
            'O servidor retornou uma resposta inválida.'
        );

    }

    // ==================================================
    // TRATAR ERROS HTTP
    // ==================================================

    if (!resposta.ok) {

        throw new Error(
            resultado.mensagem ||
            resultado.erro ||
            'Não foi possível realizar a operação.'
        );

    }

    return resultado;

}

// ======================================================
// LOGIN
// ======================================================

async function loginUsuario(dados) {

    return requisicaoAutenticacao(
        '/usuarios/login',
        dados
    );

}

// ======================================================
// CADASTRO
// ======================================================

async function cadastrarUsuario(dados) {

    return requisicaoAutenticacao(
        '/usuarios/cadastro',
        dados
    );

}

// ======================================================
// SOLICITAR RECUPERAÇÃO DE SENHA
// ======================================================

async function solicitarRecuperacaoSenha(email) {

    return requisicaoAutenticacao(
        '/usuarios/recuperar-senha',
        { email }
    );

}

// ======================================================
// REDEFINIR SENHA
// ======================================================

async function redefinirSenha(dados) {

    return requisicaoAutenticacao(
        '/usuarios/redefinir-senha',
        dados
    );

}

// ======================================================
// EXPORTAR FUNÇÕES
// ======================================================

window.autenticacaoFetch = {

    loginUsuario,
    cadastrarUsuario,
    solicitarRecuperacaoSenha,
    redefinirSenha

};
