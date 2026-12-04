
const recuperacaoSenhaServices = require('../services/recuperacaoSenhaServices.js');

// Solicitar código de recuperação
async function solicitarRecuperacao(req, res) {
    try {
        const { email } = req.body;

        const resultado = await recuperacaoSenhaServices.solicitarRecuperacao(email);

        return res.status(200).json(resultado);

    } catch (erro) {
        console.error('Erro ao solicitar recuperação:', erro.message);

        if (erro.message === 'Informe o e-mail.') {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        return res.status(500).json({
            mensagem: 'Não foi possível processar a solicitação.'
        });
    }
}

// Redefinir senha
async function redefinirSenha(req, res) {
    try {
        const { email, codigo, novaSenha, confirmarSenha } = req.body;

        const resultado = await recuperacaoSenhaServices.redefinirSenha(
            email,
            codigo,
            novaSenha,
            confirmarSenha
        );

        return res.status(200).json(resultado);

    } catch (erro) {
        console.error('Erro ao redefinir senha:', erro.message);

        const errosValidacao = [
            'Preencha todos os campos.',
            'A senha deve possuir pelo menos 8 caracteres.',
            'As senhas não coincidem.',
            'Código inválido ou expirado.'
        ];

        if (errosValidacao.includes(erro.message)) {
            return res.status(400).json({
                mensagem: erro.message
            });
        }

        return res.status(500).json({
            mensagem: 'Não foi possível redefinir a senha.'
        });
    }
}

module.exports = {
    solicitarRecuperacao,
    redefinirSenha
};
