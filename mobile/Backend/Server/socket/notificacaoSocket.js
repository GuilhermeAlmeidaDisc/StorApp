
let io = null;

// ======================================================
// CONFIGURAR INSTÂNCIA DO SOCKET.IO
// ======================================================

function configurarNotificacaoSocket(instanciaIo) {
    if (
        !instanciaIo ||
        typeof instanciaIo.to !== 'function'
    ) {
        throw new Error(
            'Instância válida do Socket.IO não fornecida.'
        );
    }

    io = instanciaIo;
}

// ======================================================
// EMITIR NOTIFICAÇÃO PARA UM USUÁRIO
// ======================================================

function emitirNotificacao(usuarioId, notificacao) {
    // Verificar configuração do Socket.IO
    if (!io) {
        console.error(
            'Socket.IO não foi configurado para notificações.'
        );

        return false;
    }

    // Validar ID do usuário
    if (
        usuarioId === undefined ||
        usuarioId === null ||
        String(usuarioId).trim() === ''
    ) {
        console.error(
            'ID do usuário não fornecido para emissão da notificação.'
        );

        return false;
    }

    const id = Number(usuarioId);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        console.error(
            'ID do usuário inválido para emissão da notificação.'
        );

        return false;
    }

    // Validar dados da notificação
    if (
        !notificacao ||
        typeof notificacao !== 'object' ||
        Array.isArray(notificacao)
    ) {
        console.error(
            'Dados da notificação inválidos.'
        );

        return false;
    }

    // Validar destinatário da notificação
    const destinatarioId = Number(notificacao.usuario_id);

    if (
        !Number.isSafeInteger(destinatarioId) ||
        destinatarioId !== id
    ) {
        console.error(
            'O destinatário não corresponde ao usuário da notificação.'
        );

        return false;
    }

    // Emitir evento para a sala específica do usuário
    io.to(`usuario:${id}`).emit(
        'notificacao:nova',
        notificacao
    );

    return true;
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    configurarNotificacaoSocket,
    emitirNotificacao
};
