const { rateLimit } = require('express-rate-limit');

const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 10,

    standardHeaders: 'draft-8',

    legacyHeaders: false,

    statusCode: 429,

    identifier: 'login',

    message: {
        mensagem: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
    }
});

module.exports = {
    limitarLogin
};
