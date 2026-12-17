
const {
    ErroAplicacao,
    STATUS_ERRO,
    ERROS_SQL
} = require('../Middleware/erros.js');

function tratarErro(erro, res) {

    // Erros personalizados da aplicação
    if (erro instanceof ErroAplicacao) {
        const status = STATUS_ERRO[erro.codigo] || 500;

        return res.status(status).json({
            mensagem: erro.message
        });
    }

    // Erros conhecidos do MySQL
    if (ERROS_SQL[erro.code]) {
        const erroSQL = ERROS_SQL[erro.code];

        return res.status(erroSQL.status).json({
            mensagem: erroSQL.mensagem
        });
    }

    // Erros inesperados
    console.error('Erro inesperado:', erro);

    return res.status(500).json({
        mensagem: 'Erro interno do servidor.'
    });
}

module.exports = {
    tratarErro
};
