
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const usuarioModel = require('../models/usuarioModel.js');
const colaboradorServices = require('./colaboradorServices.js');
const { conexao } = require('../connection/db.js');

const {
    ErroAplicacao,
    CODIGOS_ERRO
} = require('../Middleware/erros.js');

// VALIDAR ID
function validarId(id, campo = 'ID') {
    if (
        id === undefined ||
        id === null ||
        typeof id === 'boolean' ||
        typeof id === 'object' ||
        String(id).trim() === ''
    ) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const idNumerico = Number(id);

    if (!Number.isSafeInteger(idNumerico) || idNumerico <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return idNumerico;
}

// VALIDAR EMAIL
function validarEmail(email) {
    if (
        typeof email !== 'string' ||
        !email.trim() ||
        email.trim().length > 150
    ) {
        throw new ErroAplicacao(
            'Email inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const emailTratado = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTratado)) {
        throw new ErroAplicacao(
            'Informe um email válido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return emailTratado;
}

// VALIDAR SENHA
function validarSenha(senha, campo = 'Senha') {
    if (typeof senha !== 'string' || senha.length < 8) {
        throw new ErroAplicacao(
            `${campo} deve ter pelo menos 8 caracteres.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
}

// CADASTRAR USUÁRIO
async function cadastrarUsuario(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados do cadastro inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const { nome, email, senha, telefone, tipo, bio, cidade, uf } = dados;

    if (typeof nome !== 'string' || typeof senha !== 'string') {
        throw new ErroAplicacao(
            'Nome, email e senha são obrigatórios.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const nomeTratado = nome.trim();
    const emailTratado = validarEmail(email);

    if (!nomeTratado) {
        throw new ErroAplicacao(
            'O nome não pode estar vazio.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (nomeTratado.length > 120) {
        throw new ErroAplicacao(
            'O nome deve ter no máximo 120 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    validarSenha(senha);

    const tiposPermitidos = ['cliente', 'colaborador'];
    const tipoUsuario = tipo || 'cliente';

    if (typeof tipoUsuario !== 'string' || !tiposPermitidos.includes(tipoUsuario)) {
        throw new ErroAplicacao(
            "Tipo de usuário inválido. Deve ser 'cliente' ou 'colaborador'.",
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        telefone !== undefined &&
        telefone !== null &&
        typeof telefone !== 'string'
    ) {
        throw new ErroAplicacao(
            'Telefone inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const telefoneTratado = telefone?.trim() || null;

    const usuarioExistente = await usuarioModel.buscarPorEmail(emailTratado);

    if (usuarioExistente) {
        throw new ErroAplicacao(
            'Email já cadastrado.',
            CODIGOS_ERRO.CONFLITO
        );
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const conexaoTransacao = await conexao.getConnection();
    let transacaoIniciada = false;

    try {
        await conexaoTransacao.beginTransaction();
        transacaoIniciada = true;

        const novoUsuario = {
            nome: nomeTratado,
            email: emailTratado,
            senha_hash: senhaHash,
            telefone: telefoneTratado,
            tipo: tipoUsuario
        };

        const idUsuario = await usuarioModel.cadastrarNaTransacao(
            novoUsuario,
            conexaoTransacao
        );

        let perfilColaborador = null;

        if (tipoUsuario === 'colaborador') {
            perfilColaborador = await colaboradorServices.cadastrarPerfil(
                { usuario_id: idUsuario, bio, cidade, uf },
                conexaoTransacao
            );
        }

        await conexaoTransacao.commit();
        transacaoIniciada = false;

        return {
            id: idUsuario,
            nome: novoUsuario.nome,
            email: novoUsuario.email,
            telefone: novoUsuario.telefone,
            tipo: novoUsuario.tipo,
            colaborador: perfilColaborador
        };

    } catch (erro) {
        if (transacaoIniciada) {
            try {
                await conexaoTransacao.rollback();
            } catch (erroRollback) {
                console.error('Erro ao desfazer transação:', erroRollback);
            }
        }

        if (erro.code === 'ER_DUP_ENTRY') {
            throw new ErroAplicacao(
                'Email já cadastrado.',
                CODIGOS_ERRO.CONFLITO
            );
        }

        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

// LOGIN
async function loginUsuario(email, senha) {
    if (
        typeof email !== 'string' ||
        typeof senha !== 'string' ||
        !email.trim() ||
        !senha
    ) {
        throw new ErroAplicacao(
            'E-mail e senha são obrigatórios.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const emailTratado = validarEmail(email);
    const usuario = await usuarioModel.buscarPorEmail(emailTratado);

    if (!usuario) {
        throw new ErroAplicacao(
            'E-mail ou senha inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (Number(usuario.ativo) !== 1) {
        throw new ErroAplicacao(
            'Usuário inativo.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);

    if (!senhaValida) {
        throw new ErroAplicacao(
            'E-mail ou senha inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET não configurado.');
    }

    const token = jwt.sign(
        { id: usuario.id, tipo: usuario.tipo },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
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
    const usuarioId = validarId(id, 'ID do usuário');
    const usuario = await usuarioModel.buscarPorId(usuarioId);

    if (!usuario) {
        throw new ErroAplicacao(
            'Usuário não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    if (usuario.tipo !== 'colaborador') {
        return usuario;
    }

    const colaborador = await colaboradorServices.buscarMeuPerfil(usuarioId);

    return {
        ...usuario,
        colaborador_id: colaborador.id,
        bio: colaborador.bio,
        cidade: colaborador.cidade,
        uf: colaborador.uf,
        media_avaliacao: colaborador.media_avaliacao,
        verificado: colaborador.verificado
    };
}

// ATUALIZAR PERFIL
async function atualizarPerfil(id, dados) {
    const usuarioId = validarId(id, 'ID do usuário');

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados do perfil inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const camposPessoais = ['nome', 'email', 'telefone'];
    const camposProfissionais = ['bio', 'cidade', 'uf'];
    const camposPermitidos = [...camposPessoais, ...camposProfissionais];
    const camposRecebidos = Object.keys(dados);

    if (
        !camposRecebidos.length ||
        camposRecebidos.some(campo => !camposPermitidos.includes(campo))
    ) {
        throw new ErroAplicacao(
            'Informe campos válidos para atualizar.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const conexaoTransacao = await conexao.getConnection();
    let transacaoIniciada = false;

    try {
        await conexaoTransacao.beginTransaction();
        transacaoIniciada = true;

        const usuario = await usuarioModel.buscarPorId(
            usuarioId,
            conexaoTransacao
        );

        if (!usuario) {
            throw new ErroAplicacao(
                'Usuário não encontrado.',
                CODIGOS_ERRO.NAO_ENCONTRADO
            );
        }

        const possuiDadosProfissionais = camposRecebidos.some(
            campo => camposProfissionais.includes(campo)
        );

        if (possuiDadosProfissionais && usuario.tipo !== 'colaborador') {
            throw new ErroAplicacao(
                'Somente colaboradores podem atualizar dados profissionais.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        if (dados.nome !== undefined && typeof dados.nome !== 'string') {
            throw new ErroAplicacao(
                'Nome inválido.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        if (
            dados.telefone !== undefined &&
            dados.telefone !== null &&
            typeof dados.telefone !== 'string'
        ) {
            throw new ErroAplicacao(
                'Telefone inválido.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        const nome = dados.nome !== undefined
            ? dados.nome.trim()
            : usuario.nome;

        const email = dados.email !== undefined
            ? validarEmail(dados.email)
            : usuario.email;

        const telefone = dados.telefone !== undefined
            ? dados.telefone?.trim() || null
            : usuario.telefone;

        if (!nome || nome.length > 120) {
            throw new ErroAplicacao(
                'O nome deve ser preenchido e ter no máximo 120 caracteres.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        if (dados.email !== undefined) {
            const usuarioEmail = await usuarioModel.buscarPorEmail(
                email,
                conexaoTransacao
            );

            if (usuarioEmail && Number(usuarioEmail.id) !== usuarioId) {
                throw new ErroAplicacao(
                    'Email já cadastrado.',
                    CODIGOS_ERRO.CONFLITO
                );
            }
        }

        await usuarioModel.atualizarPerfil(
            usuarioId,
            { nome, email, telefone },
            conexaoTransacao
        );

        if (possuiDadosProfissionais) {
            const dadosProfissionais = {};

            for (const campo of camposProfissionais) {
                if (Object.prototype.hasOwnProperty.call(dados, campo)) {
                    dadosProfissionais[campo] = dados[campo];
                }
            }

            await colaboradorServices.atualizarMeuPerfil(
                usuarioId,
                dadosProfissionais,
                conexaoTransacao
            );
        }

        await conexaoTransacao.commit();
        transacaoIniciada = false;

    } catch (erro) {
        if (transacaoIniciada) {
            try {
                await conexaoTransacao.rollback();
            } catch (erroRollback) {
                console.error('Erro ao desfazer transação:', erroRollback);
            }
        }

        if (erro.code === 'ER_DUP_ENTRY') {
            throw new ErroAplicacao(
                'Email já cadastrado.',
                CODIGOS_ERRO.CONFLITO
            );
        }

        throw erro;

    } finally {
        conexaoTransacao.release();
    }

    return buscarPerfil(usuarioId);
}

// ALTERAR SENHA
async function alterarSenha(id, senhaAtual, novaSenha, confirmarSenha) {
    const usuarioId = validarId(id, 'ID do usuário');

    if (
        typeof senhaAtual !== 'string' ||
        typeof novaSenha !== 'string' ||
        typeof confirmarSenha !== 'string' ||
        !senhaAtual ||
        !novaSenha ||
        !confirmarSenha
    ) {
        throw new ErroAplicacao(
            'Todos os campos de senha são obrigatórios.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    validarSenha(novaSenha, 'A nova senha');

    if (novaSenha !== confirmarSenha) {
        throw new ErroAplicacao(
            'A confirmação da nova senha não corresponde.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (senhaAtual === novaSenha) {
        throw new ErroAplicacao(
            'A nova senha deve ser diferente da senha atual.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const usuario = await usuarioModel.buscarPorId(usuarioId);

    if (!usuario) {
        throw new ErroAplicacao(
            'Usuário não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const usuarioCompleto = await usuarioModel.buscarPorEmail(usuario.email);

    if (!usuarioCompleto) {
        throw new ErroAplicacao(
            'Usuário não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const senhaValida = await bcrypt.compare(
        senhaAtual,
        usuarioCompleto.senha_hash
    );

    if (!senhaValida) {
        throw new ErroAplicacao(
            'A senha atual está incorreta.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);

    await usuarioModel.atualizarSenha(usuarioId, senhaHash);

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
