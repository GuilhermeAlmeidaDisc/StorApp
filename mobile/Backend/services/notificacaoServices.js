
const notificacaoModel = require('../models/notificacaoModel.js');

const {
    ErroAplicacao,
    CODIGOS_ERRO
} = require('../Middleware/erros.js');

const TIPOS_NOTIFICACAO = [
    'nova_mensagem',
    'pedido',
    'pagamento',
    'avaliacao',
    'sistema'
];

// ======================================================
// VALIDAR ID
// ======================================================

function validarId(id, campo = 'ID') {
    if (
        id === undefined ||
        id === null ||
        String(id).trim() === '' ||
        !Number.isSafeInteger(Number(id)) ||
        Number(id) <= 0
    ) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}

// ======================================================
// VALIDAR PAGINAÇÃO
// ======================================================

function validarPaginacao(limite, deslocamento) {
    const nLimite = Number(limite ?? 30);
    const nDeslocamento = Number(deslocamento ?? 0);

    if (
        !Number.isSafeInteger(nLimite) ||
        nLimite < 1 ||
        nLimite > 100
    ) {
        throw new ErroAplicacao(
            'O limite deve ser um inteiro entre 1 e 100.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        !Number.isSafeInteger(nDeslocamento) ||
        nDeslocamento < 0
    ) {
        throw new ErroAplicacao(
            'O deslocamento deve ser um inteiro igual ou maior que zero.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return {
        limite: nLimite,
        deslocamento: nDeslocamento
    };
}

// ======================================================
// CADASTRAR NOTIFICAÇÃO
// ======================================================

async function cadastrar(dados, conexaoTransacao) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados da notificação inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const {
        usuario_id,
        tipo,
        titulo,
        mensagem,
        referencia_tipo,
        referencia_id
    } = dados;

    const usuarioId = validarId(usuario_id, 'Usuário');

    if (
        typeof tipo !== 'string' ||
        !TIPOS_NOTIFICACAO.includes(tipo)
    ) {
        throw new ErroAplicacao(
            'Tipo de notificação inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        typeof titulo !== 'string' ||
        !titulo.trim() ||
        titulo.trim().length > 150
    ) {
        throw new ErroAplicacao(
            'O título deve possuir entre 1 e 150 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        typeof mensagem !== 'string' ||
        !mensagem.trim() ||
        mensagem.trim().length > 500
    ) {
        throw new ErroAplicacao(
            'A mensagem deve possuir entre 1 e 500 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // Validar tipo da referência
    let referenciaTipo = null;

    if (referencia_tipo !== undefined && referencia_tipo !== null) {
        if (
            typeof referencia_tipo !== 'string' ||
            !referencia_tipo.trim() ||
            referencia_tipo.trim().length > 50
        ) {
            throw new ErroAplicacao(
                'Tipo de referência inválido.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }

        referenciaTipo = referencia_tipo.trim();
    }

    // Validar ID da referência
    let referenciaId = null;

    if (referencia_id !== undefined && referencia_id !== null) {
        referenciaId = validarId(
            referencia_id,
            'Referência'
        );
    }

    // Os dois campos devem ser informados juntos
    if (
        (referenciaTipo === null) !==
        (referenciaId === null)
    ) {
        throw new ErroAplicacao(
            'O tipo e o ID da referência devem ser informados juntos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    // Inserir notificação
    const id = await notificacaoModel.cadastrar(
        {
            usuario_id: usuarioId,
            tipo,
            titulo: titulo.trim(),
            mensagem: mensagem.trim(),
            referencia_tipo: referenciaTipo,
            referencia_id: referenciaId
        },
        conexaoTransacao
    );

    // Recuperar registro completo, incluindo usuario_id
    const notificacao = await notificacaoModel.buscarPorId(
        id,
        conexaoTransacao
    );

    if (!notificacao) {
        throw new ErroAplicacao(
            'Não foi possível recuperar a notificação cadastrada.',
            CODIGOS_ERRO.ERRO_INTERNO
        );
    }

    return notificacao;
}

// ======================================================
// LISTAR NOTIFICAÇÕES
// ======================================================

async function listar(usuarioId, paginacao = {}) {
    usuarioId = validarId(usuarioId, 'Usuário');

    if (
        !paginacao ||
        typeof paginacao !== 'object' ||
        Array.isArray(paginacao)
    ) {
        throw new ErroAplicacao(
            'Parâmetros de paginação inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const { limite, deslocamento } = validarPaginacao(
        paginacao.limite,
        paginacao.deslocamento
    );

    return notificacaoModel.listarPorUsuario(
        usuarioId,
        limite,
        deslocamento
    );
}

// ======================================================
// CONTAR NOTIFICAÇÕES NÃO LIDAS
// ======================================================

async function contarNaoLidas(usuarioId) {
    usuarioId = validarId(usuarioId, 'Usuário');

    return notificacaoModel.contarNaoLidas(usuarioId);
}

// ======================================================
// MARCAR NOTIFICAÇÃO COMO LIDA
// ======================================================

async function marcarComoLida(notificacaoId, usuarioId) {
    notificacaoId = validarId(
        notificacaoId,
        'Notificação'
    );

    usuarioId = validarId(
        usuarioId,
        'Usuário'
    );

    const notificacao = await notificacaoModel.buscarPorId(
        notificacaoId
    );

    if (!notificacao) {
        throw new ErroAplicacao(
            'Notificação não encontrada.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    // Garantir que a notificação pertence ao usuário
    if (Number(notificacao.usuario_id) !== usuarioId) {
        throw new ErroAplicacao(
            'Você não tem permissão para acessar esta notificação.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    // Evitar atualização desnecessária
    if (notificacao.lida_em) {
        return notificacao;
    }

    await notificacaoModel.marcarComoLida(
        notificacaoId,
        usuarioId
    );

    // Retornar o registro atualizado
    return notificacaoModel.buscarPorId(notificacaoId);
}

// ======================================================
// MARCAR TODAS COMO LIDAS
// ======================================================

async function marcarTodasComoLidas(usuarioId) {
    usuarioId = validarId(usuarioId, 'Usuário');

    const quantidade = await notificacaoModel.marcarTodasComoLidas(
        usuarioId
    );

    return {
        quantidade
    };
}

// ======================================================
// EXCLUIR NOTIFICAÇÃO
// ======================================================

async function excluir(notificacaoId, usuarioId) {
    notificacaoId = validarId(
        notificacaoId,
        'Notificação'
    );

    usuarioId = validarId(
        usuarioId,
        'Usuário'
    );

    const notificacao = await notificacaoModel.buscarPorId(
        notificacaoId
    );

    if (!notificacao) {
        throw new ErroAplicacao(
            'Notificação não encontrada.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    // Garantir que a notificação pertence ao usuário
    if (Number(notificacao.usuario_id) !== usuarioId) {
        throw new ErroAplicacao(
            'Você não tem permissão para excluir esta notificação.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    await notificacaoModel.excluir(
        notificacaoId,
        usuarioId
    );

    return {
        mensagem: 'Notificação excluída com sucesso.'
    };
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    cadastrar,
    listar,
    contarNaoLidas,
    marcarComoLida,
    marcarTodasComoLidas,
    excluir
};
