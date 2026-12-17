
const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

// =========================================
// ESCAPAR HTML
// =========================================

function escaparHTML(valor) {
    return String(valor)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// =========================================
// VALIDAR CÓDIGO DE RECUPERAÇÃO
// =========================================

function validarDados(email, codigo) {
    if (
        typeof email !== 'string' ||
        !email.trim() ||
        (typeof codigo !== 'string' && typeof codigo !== 'number')
    ) {
        throw new ErroAplicacao(
            'E-mail ou código de recuperação inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (!/^\d{6}$/.test(String(codigo))) {
        throw new ErroAplicacao(
            'O código de recuperação deve possuir 6 dígitos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
}

// =========================================
// ENVIAR CÓDIGO DE RECUPERAÇÃO
// =========================================

async function enviarCodigoRecuperacao(email, codigo) {
    validarDados(email, codigo);

    try {
        const resposta = await resend.emails.send({
            from: 'StorApp <onboarding@resend.dev>',
            to: email.trim(),
            subject: 'Recuperação de senha - StorApp',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
                    <h2>Recuperação de senha</h2>

                    <p>Recebemos uma solicitação para redefinir sua senha no StorApp.</p>

                    <p>Seu código de verificação é:</p>

                    <h1 style="letter-spacing: 8px; color: #16497c;">
                        ${codigo}
                    </h1>

                    <p>Esse código é válido por 10 minutos.</p>

                    <p>Se você não solicitou essa alteração, ignore este e-mail.</p>
                </div>
            `
        });

        if (resposta.error) {
            throw new Error(resposta.error.message);
        }

        return resposta.data;

    } catch (erro) {
        console.error('Erro ao enviar e-mail:', erro.message);

        throw new ErroAplicacao(
            'Não foi possível enviar o e-mail de recuperação.',
            CODIGOS_ERRO.ERRO_INTERNO
        );
    }
}

// =========================================
// VALIDAR DADOS DE CONTATO
// =========================================

function validarDadosContato(dados) {
    const { nome, email, assunto, mensagem } = dados || {};

    if (
        typeof nome !== 'string' ||
        typeof email !== 'string' ||
        typeof assunto !== 'string' ||
        typeof mensagem !== 'string' ||
        !nome.trim() ||
        !email.trim() ||
        !assunto.trim() ||
        !mensagem.trim()
    ) {
        throw new ErroAplicacao(
            'Dados da mensagem de contato inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
}

// =========================================
// ENVIAR MENSAGEM DE CONTATO
// =========================================

async function enviarMensagemContato(dados) {
    validarDadosContato(dados);

    const nome = escaparHTML(dados.nome.trim());
    const email = dados.email.trim().toLowerCase();
    const mensagem = escaparHTML(dados.mensagem.trim());

    const assuntos = {
        duvida: 'Dúvida',
        suporte: 'Suporte',
        conta: 'Problemas com a conta',
        seguranca: 'Segurança',
        sugestao: 'Sugestão',
        outro: 'Outro'
    };

    const assuntoFormatado = assuntos[dados.assunto.trim()];

    if (!assuntoFormatado) {
        throw new ErroAplicacao(
            'O assunto informado é inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const destinatario = process.env.EMAIL_CONTATO;

    if (!destinatario) {
        console.error('EMAIL_CONTATO não foi configurado.');

        throw new ErroAplicacao(
            'Serviço de contato temporariamente indisponível.',
            CODIGOS_ERRO.ERRO_INTERNO
        );
    }

    try {
        const resposta = await resend.emails.send({
            from: 'StorApp <onboarding@resend.dev>',
            to: destinatario,
            replyTo: email,
            subject: `Contato StorApp - ${assuntoFormatado}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                    <h2 style="color: #16497c;">Nova mensagem de contato</h2>

                    <p><strong>Nome:</strong> ${nome}</p>
                    <p><strong>E-mail:</strong> ${escaparHTML(email)}</p>
                    <p><strong>Assunto:</strong> ${assuntoFormatado}</p>

                    <hr>

                    <h3>Mensagem:</h3>
                    <p style="white-space: pre-wrap;">${mensagem}</p>
                </div>
            `
        });

        if (resposta.error) {
            throw new Error(resposta.error.message);
        }

        return resposta.data;

    } catch (erro) {
        console.error(
            'Erro ao enviar mensagem de contato:',
            erro.message
        );

        throw new ErroAplicacao(
            'Não foi possível enviar a notificação de contato.',
            CODIGOS_ERRO.ERRO_INTERNO
        );
    }
}

module.exports = {
    enviarCodigoRecuperacao,
    enviarMensagemContato
};
