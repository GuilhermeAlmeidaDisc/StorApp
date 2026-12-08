const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

function validarDados(email, codigo) {
    if (typeof email !== 'string' || !email.trim() || (typeof codigo !== 'string' && typeof codigo !== 'number')) {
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
        throw new ErroAplicacao('Não foi possível enviar o e-mail de recuperação.', CODIGOS_ERRO.ERRO_INTERNO);
    }
}

module.exports = {
    enviarCodigoRecuperacao
};
