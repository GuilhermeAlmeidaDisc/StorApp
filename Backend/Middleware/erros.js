
class ErroAplicacao extends Error {
    constructor(mensagem, codigo) {
        super(mensagem);

        this.codigo = codigo;
        this.name = 'ErroAplicacao';
    }
}

const CODIGOS_ERRO = {
    ERRO_VALIDACAO: 'ERRO_VALIDACAO',
    NAO_AUTENTICADO: 'NAO_AUTENTICADO',
    NAO_AUTORIZADO: 'NAO_AUTORIZADO',
    NAO_ENCONTRADO: 'NAO_ENCONTRADO',
    CONFLITO: 'CONFLITO',
    ERRO_INTERNO: 'ERRO_INTERNO'
};

const STATUS_ERRO = {
    [CODIGOS_ERRO.ERRO_VALIDACAO]: 400,
    [CODIGOS_ERRO.NAO_AUTENTICADO]: 401,
    [CODIGOS_ERRO.NAO_AUTORIZADO]: 403,
    [CODIGOS_ERRO.NAO_ENCONTRADO]: 404,
    [CODIGOS_ERRO.CONFLITO]: 409,
    [CODIGOS_ERRO.ERRO_INTERNO]: 500
};

const ERROS_SQL = {
    ER_DUP_ENTRY: {
        status: 409,
        mensagem: 'Já existe um registro com esses dados.'
    },

    ER_ROW_IS_REFERENCED_2: {
        status: 409,
        mensagem: 'Não é possível excluir este registro porque existem registros associados a ele.'
    },

    ER_ROW_IS_REFERENCED: {
        status: 409,
        mensagem: 'Não é possível excluir este registro porque existem registros associados a ele.'
    },

    ER_NO_REFERENCED_ROW_2: {
        status: 400,
        mensagem: 'Não foi possível realizar a operação porque um registro relacionado não existe.'
    },

    ER_NO_REFERENCED_ROW: {
        status: 400,
        mensagem: 'Não foi possível realizar a operação porque um registro relacionado não existe.'
    }
};

module.exports = {
    ErroAplicacao,
    CODIGOS_ERRO,
    STATUS_ERRO,
    ERROS_SQL
};
