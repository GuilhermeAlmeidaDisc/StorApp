
const usuarioService = require('../services/usuarioServices.js');

// ==========================================
// TRATAMENTO DE ERROS
// ==========================================

function responderErro(res, erro, contexto) {
    const mensagem = erro?.message || '';

    const errosValidacao = [
        'Nome, email e senha são obrigatórios.',
        'O nome não pode estar vazio.',
        'A senha deve ter pelo menos 8 caracteres.',
        "Tipo de usuário inválido. Deve ser 'cliente' ou 'colaborador'.",
        'Telefone inválido.',
        'E-mail e senha são obrigatórios.',
        'Dados de login inválidos.',
        'Dados do perfil inválidos.',
        'Informe pelo menos um campo para atualizar.',
        'Nome inválido.',
        'Email inválido.',
        'O email não pode estar vazio.',
        'O nome deve ter no máximo 120 caracteres.',
        'O email deve ter no máximo 150 caracteres.',
        'Todos os campos de senha são obrigatórios.',
        'Dados de senha inválidos.',
        'A nova senha deve ter pelo menos 8 caracteres.',
        'A confirmação da nova senha não corresponde.',
        'A nova senha deve ser diferente da senha atual.'
    ];

    if (errosValidacao.includes(mensagem)) {
        return res.status(400).json({
            mensagem
        });
    }

    if (
        mensagem === 'Email já cadastrado.'
    ) {
        return res.status(409).json({
            mensagem
        });
    }

    if (
        mensagem === 'Usuário não encontrado.'
    ) {
        return res.status(404).json({
            mensagem
        });
    }

    if (
        mensagem === 'E-mail ou senha inválidos.' ||
        mensagem === 'A senha atual está incorreta.'
    ) {
        return res.status(401).json({
            mensagem
        });
    }

    if (mensagem === 'Usuário inativo.') {
        return res.status(403).json({
            mensagem
        });
    }

    console.error(`${contexto}:`, erro);

    return res.status(500).json({
        mensagem: 'Erro interno ao processar a solicitação.'
    });
}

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
        return responderErro(
            res,
            erro,
            'ERRO AO CADASTRAR USUÁRIO'
        );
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
        return responderErro(
            res,
            erro,
            'ERRO AO REALIZAR LOGIN'
        );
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
        return responderErro(
            res,
            erro,
            'ERRO AO BUSCAR PERFIL'
        );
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
        return responderErro(
            res,
            erro,
            'ERRO AO ATUALIZAR PERFIL'
        );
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
        return responderErro(
            res,
            erro,
            'ERRO AO ALTERAR SENHA'
        );
    }
}

// ==========================================
// EXPORTAÇÕES
// ==========================================

module.exports = {
    cadastrarUsuario,
    login,
    buscarPerfil,
    atualizarPerfil,
    alterarSenha
};
