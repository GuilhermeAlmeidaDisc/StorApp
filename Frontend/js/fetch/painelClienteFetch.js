
const API_URL = window.CONFIG?.API_URL || 'http://localhost:3000';

// ======================================================
// RECUPERAR SESSÃO
// ======================================================

function obterSessao() {

    const armazenamento = localStorage.getItem('token')
        ? localStorage
        : sessionStorage;

    const token = armazenamento.getItem('token');
    const usuarioJSON = armazenamento.getItem('usuario');

    if (!token || !usuarioJSON) {
        throw new Error('Sua sessão expirou. Faça login novamente.');
    }

    let usuario;

    try {
        usuario = JSON.parse(usuarioJSON);
    } catch (erro) {
        throw new Error('Não foi possível recuperar os dados da sessão.');
    }

    if (!usuario || usuario.tipo !== 'cliente') {
        throw new Error('Esta área é exclusiva para clientes.');
    }

    return { token, usuario };
}

// ======================================================
// FUNÇÃO AUXILIAR PARA REQUISIÇÕES AUTENTICADAS
// ======================================================

async function requisicaoPainel(endpoint, metodo = 'GET', dados = null) {

    const { token } = obterSessao();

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

    if (resposta.status === 401) {

        encerrarSessao();

        window.location.href = 'login.html';

        throw new Error('Sua sessão expirou. Faça login novamente.');

    }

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
// PERFIL DO CLIENTE
// ======================================================

async function buscarPerfilCliente() {

    return requisicaoPainel('/usuarios/perfil');

}

// ======================================================
// PEDIDOS DO CLIENTE
// ======================================================

async function buscarPedidosCliente() {

    return requisicaoPainel('/pedidos/cliente');

}

// ======================================================
// PEDIDO ESPECÍFICO
// ======================================================

async function buscarPedidoCliente(id) {

    if (!id) {
        throw new Error('Informe o identificador do pedido.');
    }

    return requisicaoPainel(
        `/pedidos/cliente/${encodeURIComponent(id)}`
    );

}

// ======================================================
// FAVORITOS
// ======================================================

async function buscarFavoritosCliente() {

    return requisicaoPainel('/favoritos');

}

// ======================================================
// NOTIFICAÇÕES
// ======================================================

async function buscarNotificacoesCliente() {

    return requisicaoPainel('/notificacoes');

}

// ======================================================
// CONTAR NOTIFICAÇÕES NÃO LIDAS
// ======================================================

async function contarNotificacoesNaoLidas() {

    return requisicaoPainel('/notificacoes/nao-lidas');

}

// ======================================================
// MARCAR TODAS AS NOTIFICAÇÕES COMO LIDAS
// ======================================================

async function marcarTodasNotificacoesComoLidas() {

    return requisicaoPainel(
        '/notificacoes/marcar-todas-lidas',
        'PATCH'
    );

}

// ======================================================
// MARCAR UMA NOTIFICAÇÃO COMO LIDA
// ======================================================

async function marcarNotificacaoComoLida(id) {

    if (!id) {
        throw new Error('Informe o identificador da notificação.');
    }

    return requisicaoPainel(
        `/notificacoes/${encodeURIComponent(id)}/lida`,
        'PATCH'
    );

}

// ======================================================
// EXCLUIR NOTIFICAÇÃO
// ======================================================

async function excluirNotificacao(id) {

    if (!id) {
        throw new Error('Informe o identificador da notificação.');
    }

    return requisicaoPainel(
        `/notificacoes/${encodeURIComponent(id)}`,
        'DELETE'
    );

}

// ======================================================
// ENCERRAR SESSÃO
// ======================================================

function encerrarSessao() {

    localStorage.removeItem('token');
    localStorage.removeItem('usuario');

    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');

}

// ======================================================
// EXPORTAR FUNÇÕES
// ======================================================

window.painelClienteFetch = {

    obterSessao,
    buscarPerfilCliente,
    buscarPedidosCliente,
    buscarPedidoCliente,
    buscarFavoritosCliente,
    buscarNotificacoesCliente,
    contarNotificacoesNaoLidas,
    marcarTodasNotificacoesComoLidas,
    marcarNotificacaoComoLida,
    excluirNotificacao,
    encerrarSessao

};
