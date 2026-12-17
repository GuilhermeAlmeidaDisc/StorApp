
const jwt = require('jsonwebtoken');

function autenticar(req, res, next) {
    const autorizacao = req.headers.authorization;

    if (!autorizacao) {
        return res.status(401).json({
            mensagem: 'Token não fornecido.'
        });
    }

    const partes = autorizacao.trim().split(/\s+/);

    if (
        partes.length !== 2 ||
        partes[0] !== 'Bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            mensagem: 'Formato de token inválido.'
        });
    }

    if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET não configurado.');

        return res.status(500).json({
            mensagem: 'Erro interno de autenticação.'
        });
    }

    try {
        const dadosUsuario = jwt.verify(
            partes[1],
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        if (
            !dadosUsuario ||
            !dadosUsuario.id ||
            !dadosUsuario.tipo
        ) {
            return res.status(401).json({
                mensagem: 'Token inválido.'
            });
        }

        req.usuario = dadosUsuario;

        return next();

    } catch (erro) {
        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }
}

module.exports = {
    autenticar
};
