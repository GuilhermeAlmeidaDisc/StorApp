
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

async function enviarCodigoRecuperacao(email, codigo) {
    try {
        const resposta = await resend.emails.send({
            from: 'StorApp <onboarding@resend.dev>',
            to: email,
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
        throw new Error('Não foi possível enviar o e-mail de recuperação.');
    }
}

module.exports = {
    enviarCodigoRecuperacao
};
