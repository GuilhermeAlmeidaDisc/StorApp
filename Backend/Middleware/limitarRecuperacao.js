const { rateLimit } = require('express-rate-limit');

const limitarRecuperacao = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: 'draft-8',

    legacyHeaders: false,

    statusCode: 429,

    identifier: 'recuperacao-senha',

    message: {
        mensagem: 'Muitas tentativas de recuperação. Tente novamente em 15 minutos.'
    }
});

module.exports = {
    limitarRecuperacao
};
