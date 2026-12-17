
const jwt = require('jsonwebtoken');

// ======================================================
// AUTENTICAR CONEXÃO SOCKET.IO
// ======================================================

function autenticarSocket(socket, next) {
    try {
        // ==============================================
        // OBTER TOKEN
        // ==============================================

        const tokenRecebido =
            socket.handshake.auth?.token ??
            socket.handshake.headers?.authorization;

        if (
            typeof tokenRecebido !== 'string' ||
            !tokenRecebido.trim()
        ) {
            return next(
                new Error('Token não fornecido.')
            );
        }

        // ==============================================
        // VALIDAR FORMATO DO TOKEN
        // ==============================================

        const partes = tokenRecebido.trim().split(/\s+/);

        let token;

        if (
            partes.length === 2 &&
            partes[0].toLowerCase() === 'bearer' &&
            partes[1]
        ) {
            token = partes[1];

        } else if (
            partes.length === 1 &&
            partes[0]
        ) {
            token = partes[0];

        } else {
            return next(
                new Error('Formato de token inválido.')
            );
        }

        // ==============================================
        // VALIDAR SECRET
        // ==============================================

        const jwtSecret = process.env.JWT_SECRET;

        if (
            typeof jwtSecret !== 'string' ||
            !jwtSecret.trim()
        ) {
            console.error(
                'JWT_SECRET não configurado corretamente.'
            );

            return next(
                new Error('Erro interno de autenticação.')
            );
        }

        // ==============================================
        // VERIFICAR TOKEN
        // ==============================================

        const dadosUsuario = jwt.verify(
            token,
            jwtSecret,
            {
                algorithms: ['HS256']
            }
        );

        // ==============================================
        // VALIDAR PAYLOAD
        // ==============================================

        if (
            !dadosUsuario ||
            typeof dadosUsuario !== 'object' ||
            Array.isArray(dadosUsuario)
        ) {
            return next(
                new Error('Dados do usuário inválidos.')
            );
        }

        // ==============================================
        // VALIDAR ID E TIPO DO USUÁRIO
        // ==============================================

        const usuarioId = dadosUsuario.id;

        const tiposPermitidos = [
            'cliente',
            'colaborador',
            'admin'
        ];

        if (
            !Number.isSafeInteger(usuarioId) ||
            usuarioId <= 0 ||
            typeof dadosUsuario.tipo !== 'string' ||
            !tiposPermitidos.includes(dadosUsuario.tipo)
        ) {
            return next(
                new Error('Dados do usuário inválidos.')
            );
        }

        // ==============================================
        // DISPONIBILIZAR USUÁRIO NO SOCKET
        // ==============================================

        socket.usuario = {
            ...dadosUsuario,
            id: usuarioId
        };

        return next();

    } catch (erro) {
        if (erro.name === 'TokenExpiredError') {
            return next(
                new Error('Token expirado.')
            );
        }

        if (
            erro.name === 'JsonWebTokenError' ||
            erro.name === 'NotBeforeError'
        ) {
            return next(
                new Error('Token inválido.')
            );
        }

        console.error(
            'Erro ao autenticar conexão Socket.IO:',
            erro
        );

        return next(
            new Error('Erro interno de autenticação.')
        );
    }
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    autenticarSocket
};
