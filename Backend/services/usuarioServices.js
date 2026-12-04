
const jwt = require('jsonwebtoken');
const usuarioModel = require('../Model/usuarioModel.js');
const bcrypt = require('bcrypt');
const { conexao } = require('../connection/db.js');
const colaboradorServices = require('./colaboradorServices.js');

// CADASTRAR USUÁRIO
async function cadastrarUsuario(dados) {
    const {
        nome,
        email,
        senha,
        telefone,
        tipo,
        bio,
        cidade,
        uf
    } = dados;

    if (
        typeof nome !== 'string' ||
        typeof email !== 'string' ||
        typeof senha !== 'string'
    ) {
        throw new Error('Nome, email e senha são obrigatórios.');
    }

    const nomeTratado = nome.trim();
    const emailTratado = email.trim().toLowerCase();

    if (!nomeTratado) {
        throw new Error('O nome não pode estar vazio.');
    }

    if (senha.length < 8) {
        throw new Error('A senha deve ter pelo menos 8 caracteres.');
    }

    const tiposPermitidos = ['cliente', 'colaborador'];
    const tipoUsuario = tipo || 'cliente';

    if (
        typeof tipoUsuario !== 'string' ||
        !tiposPermitidos.includes(tipoUsuario)
    ) {
        throw new Error(
            "Tipo de usuário inválido. Deve ser 'cliente' ou 'colaborador'."
        );
    }

    if (
        telefone !== undefined &&
        telefone !== null &&
        typeof telefone !== 'string'
    ) {
        throw new Error('Telefone inválido.');
    }

    const usuarioExistente = await usuarioModel.buscarPorEmail(emailTratado);

    if (usuarioExistente) {
        throw new Error('Email já cadastrado.');
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const conexaoTransacao = await conexao.getConnection();

    try {
        await conexaoTransacao.beginTransaction();

        const novoUsuario = {
            nome: nomeTratado,
            email: emailTratado,
            senha_hash: senhaHash,
            telefone: telefone?.trim() || null,
            tipo: tipoUsuario
        };

        const idUsuario = await usuarioModel.cadastrarNaTransacao(
            novoUsuario,
            conexaoTransacao
        );

        let perfilColaborador = null;

        if (tipoUsuario === 'colaborador') {
            perfilColaborador = await colaboradorServices.cadastrarPerfil(
                {
                    usuario_id: idUsuario,
                    bio,
                    cidade,
                    uf
                },
                conexaoTransacao
            );
        }

        await conexaoTransacao.commit();

        return {
            id: idUsuario,
            nome: novoUsuario.nome,
            email: novoUsuario.email,
            telefone: novoUsuario.telefone,
            tipo: novoUsuario.tipo,
            colaborador: perfilColaborador
        };

    } catch (erro) {
        try {
            await conexaoTransacao.rollback();
        } catch (erroRollback) {
            console.error('ERRO AO DESFAZER TRANSAÇÃO:', erroRollback);
        }

        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

// LOGIN
async function loginUsuario(email, senha) {
    if (!email || !senha) {
        throw new Error('E-mail e senha são obrigatórios.');
    }

    if (typeof email !== 'string' || typeof senha !== 'string') {
        throw new Error('Dados de login inválidos.');
    }

    const emailTratado = email.trim().toLowerCase();
    const usuario = await usuarioModel.buscarPorEmail(emailTratado);

    if (!usuario) {
        throw new Error('E-mail ou senha inválidos.');
    }

    if (Number(usuario.ativo) !== 1) {
        throw new Error('Usuário inativo.');
    }

    const senhaValida = await bcrypt.compare(
        senha,
        usuario.senha_hash
    );

    if (!senhaValida) {
        throw new Error('E-mail ou senha inválidos.');
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            tipo: usuario.tipo
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1d'
        }
    );

    return {
        token,
        usuario: {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            telefone: usuario.telefone,
            tipo: usuario.tipo
        }
    };
}

// BUSCAR PERFIL
async function buscarPerfil(id) {
    const usuario = await usuarioModel.buscarPorId(id);

    if (!usuario) {
        throw new Error('Usuário não encontrado.');
    }

    return usuario;
}

// ATUALIZAR PERFIL
async function atualizarPerfil(id, dados) {
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw new Error('Dados do perfil inválidos.');
    }

    const { nome, email, telefone } = dados;

    if (
        nome === undefined &&
        email === undefined &&
        telefone === undefined
    ) {
        throw new Error('Informe pelo menos um campo para atualizar.');
    }

    if (
        nome !== undefined &&
        typeof nome !== 'string'
    ) {
        throw new Error('Nome inválido.');
    }

    if (
        email !== undefined &&
        typeof email !== 'string'
    ) {
        throw new Error('Email inválido.');
    }

    if (
        telefone !== undefined &&
        telefone !== null &&
        typeof telefone !== 'string'
    ) {
        throw new Error('Telefone inválido.');
    }

    const usuario = await usuarioModel.buscarPorId(id);

    if (!usuario) {
        throw new Error('Usuário não encontrado.');
    }

    const nomeTratado = nome !== undefined
        ? nome.trim()
        : usuario.nome;

    const emailTratado = email !== undefined
        ? email.trim().toLowerCase()
        : usuario.email;

    const telefoneTratado = telefone !== undefined
        ? (telefone?.trim() || null)
        : usuario.telefone;

    if (!nomeTratado) {
        throw new Error('O nome não pode estar vazio.');
    }

    if (!emailTratado) {
        throw new Error('O email não pode estar vazio.');
    }

    if (nomeTratado.length > 120) {
        throw new Error('O nome deve ter no máximo 120 caracteres.');
    }

    if (emailTratado.length > 150) {
        throw new Error('O email deve ter no máximo 150 caracteres.');
    }

    if (email !== undefined) {
        const usuarioEmail = await usuarioModel.buscarPorEmail(emailTratado);

        if (
            usuarioEmail &&
            Number(usuarioEmail.id) !== Number(id)
        ) {
            throw new Error('Email já cadastrado.');
        }
    }

    await usuarioModel.atualizarPerfil(id, {
        nome: nomeTratado,
        email: emailTratado,
        telefone: telefoneTratado
    });

    return await usuarioModel.buscarPorId(id);
}

// ALTERAR SENHA
async function alterarSenha(id, senhaAtual, novaSenha, confirmarSenha) {
    if (!senhaAtual || !novaSenha || !confirmarSenha) {
        throw new Error('Todos os campos de senha são obrigatórios.');
    }

    if (
        typeof senhaAtual !== 'string' ||
        typeof novaSenha !== 'string' ||
        typeof confirmarSenha !== 'string'
    ) {
        throw new Error('Dados de senha inválidos.');
    }

    if (novaSenha.length < 8) {
        throw new Error('A nova senha deve ter pelo menos 8 caracteres.');
    }

    if (novaSenha !== confirmarSenha) {
        throw new Error('A confirmação da nova senha não corresponde.');
    }

    if (senhaAtual === novaSenha) {
        throw new Error('A nova senha deve ser diferente da senha atual.');
    }

    const usuario = await usuarioModel.buscarPorId(id);

    if (!usuario) {
        throw new Error('Usuário não encontrado.');
    }

    const usuarioCompleto = await usuarioModel.buscarPorEmail(usuario.email);

    const senhaValida = await bcrypt.compare(
        senhaAtual,
        usuarioCompleto.senha_hash
    );

    if (!senhaValida) {
        throw new Error('A senha atual está incorreta.');
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);

    await usuarioModel.atualizarSenha(id, senhaHash);

    return {
        mensagem: 'Senha alterada com sucesso.'
    };
}

module.exports = {
    cadastrarUsuario,
    loginUsuario,
    buscarPerfil,
    atualizarPerfil,
    alterarSenha
};
