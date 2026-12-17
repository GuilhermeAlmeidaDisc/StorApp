
const contatoModel = require('../models/contatoModel.js');
const emailServices = require('./emailServices.js');

const {
    ErroAplicacao,
    CODIGOS_ERRO
} = require('../Middleware/erros.js');

// =========================================
// VALIDAR DADOS DO FORMULÁRIO
// =========================================

function validarDados(dados) {
    const { nome, email, assunto, mensagem } = dados || {};

    if (
        typeof nome !== 'string' ||
        typeof email !== 'string' ||
        typeof assunto !== 'string' ||
        typeof mensagem !== 'string'
    ) {
        throw new ErroAplicacao(
            'Dados de contato inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();
    const assuntoLimpo = assunto.trim();
    const mensagemLimpa = mensagem.trim();

    if (!nomeLimpo || nomeLimpo.length > 120) {
        throw new ErroAplicacao(
            'O nome deve possuir entre 1 e 120 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        !emailLimpo ||
        emailLimpo.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)
    ) {
        throw new ErroAplicacao(
            'Informe um endereço de e-mail válido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const assuntosPermitidos = [
        'duvida',
        'suporte',
        'conta',
        'seguranca',
        'sugestao',
        'outro'
    ];

    if (!assuntosPermitidos.includes(assuntoLimpo)) {
        throw new ErroAplicacao(
            'O assunto informado é inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (!mensagemLimpa || mensagemLimpa.length > 2000) {
        throw new ErroAplicacao(
            'A mensagem deve possuir entre 1 e 2000 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return {
        nome: nomeLimpo,
        email: emailLimpo,
        assunto: assuntoLimpo,
        mensagem: mensagemLimpa
    };
}

// =========================================
// REGISTRAR MENSAGEM
// =========================================

async function registrarMensagem(dados) {
    const dadosValidados = validarDados(dados);

    // Primeiro registra a mensagem no banco
    const mensagemCriada = await contatoModel.criarMensagem(
        dadosValidados
    );

    // Depois tenta enviar a notificação
    try {
        await emailServices.enviarMensagemContato(dadosValidados);

    } catch (erro) {
        console.error(
            'Falha ao enviar notificação de contato:',
            erro.message
        );

        return {
            mensagem: 'Sua mensagem foi registrada, mas a notificação por e-mail não pôde ser enviada.',
            id: mensagemCriada.id,
            emailEnviado: false
        };
    }

    // Atualiza o banco após confirmação do envio
    await contatoModel.atualizarStatusEmail(
        mensagemCriada.id,
        true
    );

    return {
        mensagem: 'Mensagem enviada com sucesso.',
        id: mensagemCriada.id,
        emailEnviado: true
    };
}

module.exports = {
    registrarMensagem
};
