
const usuarioService = require('../services/usuarioServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');

const {
    ErroAplicacao,
    CODIGOS_ERRO
} = require('../Middleware/erros.js');
// ==========================================
// CADASTRAR USUÁRIO
// ==========================================

async function cadastrarUsuario(req, res) {
    try {
        const usuario = await usuarioService.cadastrarUsuario(
            req.body || {}
        );

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso.',
            usuario
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// LOGIN
// ==========================================

async function login(req, res) {
    try {
        const { email, senha } = req.body || {};

        const resultado = await usuarioService.loginUsuario(
            email,
            senha
        );

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso.',
            token: resultado.token,
            usuario: resultado.usuario
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// BUSCAR PERFIL
// ==========================================

async function buscarPerfil(req, res) {
    try {
        const usuario = await usuarioService.buscarPerfil(
            req.usuario.id
        );

        return res.status(200).json({
            mensagem: 'Perfil encontrado com sucesso.',
            usuario
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// ATUALIZAR PERFIL
// ==========================================

async function atualizarPerfil(req, res) {
    try {
        const usuario = await usuarioService.atualizarPerfil(
            req.usuario.id,
            req.body || {}
        );

        return res.status(200).json({
            mensagem: 'Perfil atualizado com sucesso.',
            usuario
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// ALTERAR SENHA
// ==========================================

async function alterarSenha(req, res) {
    try {
        const {
            senhaAtual,
            novaSenha,
            confirmarSenha
        } = req.body || {};

        const resultado = await usuarioService.alterarSenha(
            req.usuario.id,
            senhaAtual,
            novaSenha,
            confirmarSenha
        );

        return res.status(200).json({
            mensagem: resultado.mensagem
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}
// ==========================================
// CONEXAO COM O MOBILE
// ==========================================

async function loginCliente(req, res) {
    try {
        const { email, senha } = req.body || {};

        const resultado = await usuarioService.loginUsuario(        
            email,
            senha
        );

        if (resultado.usuario.tipo !== 'cliente') {
          throw new ErroAplicacao(
       'Acesso permitido somente para clientes.',
          CODIGOS_ERRO.ERRO_VALIDACAO
);
        }

        return res.status(200).json({   
            mensagem: 'Login realizado com sucesso.',
            token: resultado.token,
            usuario: resultado.usuario
        });

    } catch (erro) {
        return tratarErro(erro, res);
    }
}

// ==========================================
// EXPORTAÇÕES
// ==========================================

module.exports = {
    cadastrarUsuario,
    login,
    loginCliente,
    buscarPerfil,
    atualizarPerfil,
    alterarSenha
};
