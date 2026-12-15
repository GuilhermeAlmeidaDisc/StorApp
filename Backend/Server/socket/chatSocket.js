
const mensagemServices = require('../../services/mensagemServices.js');
const mensagemModel = require('../../models/mensagemModel.js');

const {
    emitirNotificacao
} = require('./notificacaoSocket.js');

const STATUS_SEM_CHAT = ['cancelado', 'recusado'];

// ======================================================
// VALIDAR ID
// ======================================================

function validarId(id) {
    if (
        id === undefined ||
        id === null ||
        String(id).trim() === ''
    ) {
        return null;
    }

    const numero = Number(id);

    if (
        !Number.isSafeInteger(numero) ||
        numero <= 0
    ) {
        return null;
    }

    return numero;
}

// ======================================================
// EXTRAIR ID DA CONVERSA
// ======================================================

function obterConversaId(dados) {
    if (
        dados === null ||
        dados === undefined
    ) {
        return null;
    }

    if (typeof dados === 'object') {
        if (Array.isArray(dados)) {
            return null;
        }

        return validarId(
            dados.conversaId ?? dados.conversa_id
        );
    }

    return validarId(dados);
}

// ======================================================
// RESPONDER AO CLIENTE
// ======================================================

function responder(callback, dados) {
    if (typeof callback === 'function') {
        callback(dados);
    }
}

// ======================================================
// BUSCAR E VALIDAR PARTICIPAÇÃO
// ======================================================

async function validarParticipacao(conversaId, usuarioId) {
    const participantes =
        await mensagemModel.buscarParticipantesConversa(
            conversaId
        );

    if (!participantes) {
        return null;
    }

    const clienteId = Number(participantes.cliente_id);

    const colaboradorId = Number(
        participantes.colaborador_usuario_id
    );

    const participa =
        usuarioId === clienteId ||
        usuarioId === colaboradorId;

    if (!participa) {
        return null;
    }

    return participantes;
}

// ======================================================
// VALIDAR STATUS DO PEDIDO
// ======================================================

function pedidoPermiteChat(participantes) {
    if (!participantes) {
        return false;
    }

    return !STATUS_SEM_CHAT.includes(
        participantes.pedido_status
    );
}

// ======================================================
// CONFIGURAR CHAT
// ======================================================

function configurarChat(io) {
    if (
        !io ||
        typeof io.on !== 'function' ||
        typeof io.to !== 'function'
    ) {
        throw new Error(
            'Instância válida do Socket.IO não fornecida.'
        );
    }

    io.on('connection', (socket) => {

        // ==============================================
        // VALIDAR USUÁRIO AUTENTICADO
        // ==============================================

        const usuarioId = validarId(
            socket.usuario?.id
        );

        if (!usuarioId) {
            console.error(
                'Conexão Socket.IO sem usuário autenticado válido.'
            );

            socket.disconnect(true);
            return;
        }

        // ==============================================
        // ENTRAR NA SALA PESSOAL DO USUÁRIO
        // ==============================================

        socket.join(`usuario:${usuarioId}`);

        console.log(
            `Usuário ${usuarioId} conectado ao chat.`
        );

        // ==============================================
        // ENTRAR EM UMA CONVERSA
        // ==============================================

        socket.on('conversa:entrar', async (dados, callback) => {
            try {
                const conversaId = obterConversaId(dados);

                if (!conversaId) {
                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'ID da conversa inválido.'
                    });
                }

                const participantes = await validarParticipacao(
                    conversaId,
                    usuarioId
                );

                if (!participantes) {
                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'Conversa não encontrada ou acesso não autorizado.'
                    });
                }

                if (!pedidoPermiteChat(participantes)) {
                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'Não é possível acessar o chat de um pedido cancelado ou recusado.'
                    });
                }

                const sala = `conversa:${conversaId}`;

                await socket.join(sala);

                return responder(callback, {
                    sucesso: true,
                    mensagem: 'Você entrou na conversa.',
                    conversa_id: conversaId
                });

            } catch (erro) {
                console.error(
                    'Erro ao entrar na conversa:',
                    erro
                );

                return responder(callback, {
                    sucesso: false,
                    mensagem: 'Não foi possível entrar na conversa.'
                });
            }
        });

        // ==============================================
        // SAIR DE UMA CONVERSA
        // ==============================================

        socket.on('conversa:sair', async (dados, callback) => {
            try {
                const conversaId = obterConversaId(dados);

                if (!conversaId) {
                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'ID da conversa inválido.'
                    });
                }

                const participantes = await validarParticipacao(
                    conversaId,
                    usuarioId
                );

                if (!participantes) {
                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'Conversa não encontrada ou acesso não autorizado.'
                    });
                }

                await socket.leave(
                    `conversa:${conversaId}`
                );

                return responder(callback, {
                    sucesso: true,
                    mensagem: 'Você saiu da conversa.'
                });

            } catch (erro) {
                console.error(
                    'Erro ao sair da conversa:',
                    erro
                );

                return responder(callback, {
                    sucesso: false,
                    mensagem: 'Não foi possível sair da conversa.'
                });
            }
        });

        // ==============================================
        // ENVIAR MENSAGEM
        // ==============================================

        socket.on('mensagem:enviar', async (dados, callback) => {
            try {
                if (
                    !dados ||
                    typeof dados !== 'object' ||
                    Array.isArray(dados)
                ) {
                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'Dados da mensagem inválidos.'
                    });
                }

                const conversaId = obterConversaId(dados);
                const conteudo = dados.conteudo;

                if (!conversaId) {
                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'ID da conversa inválido.'
                    });
                }

                // O Service valida o participante, o pedido
                // e o conteúdo, além de salvar a mensagem
                // e a notificação na mesma transação.

                const resultado =
                    await mensagemServices.enviarMensagem({
                        conversa_id: conversaId,
                        remetente_id: usuarioId,
                        conteudo
                    });

                if (
                    !resultado ||
                    !resultado.mensagem
                ) {
                    throw new Error(
                        'O serviço não retornou a mensagem persistida.'
                    );
                }

                const sala = `conversa:${conversaId}`;

                // Envia a mensagem para os participantes
                // conectados à sala da conversa.

                io.to(sala).emit(
                    'mensagem:nova',
                    resultado.mensagem
                );

                // Se o remetente não estiver na sala,
                // envia a mensagem diretamente para ele.

                if (!socket.rooms.has(sala)) {
                    socket.emit(
                        'mensagem:nova',
                        resultado.mensagem
                    );
                }

                // A notificação já foi salva pelo Service.
                // Aqui ocorre somente a emissão em tempo real.

                if (resultado.notificacao) {
                    try {
                        emitirNotificacao(
                            resultado.notificacao.usuario_id,
                            resultado.notificacao
                        );
                    } catch (erroNotificacao) {
                        console.error(
                            'Erro ao emitir notificação da mensagem:',
                            erroNotificacao
                        );
                    }
                }

                return responder(callback, {
                    sucesso: true,
                    mensagem: 'Mensagem enviada com sucesso.',
                    dados: resultado.mensagem
                });

            } catch (erro) {
                console.error(
                    'Erro ao enviar mensagem:',
                    erro
                );

                return responder(callback, {
                    sucesso: false,
                    mensagem: 'Não foi possível enviar a mensagem.'
                });
            }
        });

        // ==============================================
        // MARCAR MENSAGENS COMO LIDAS
        // ==============================================

        socket.on(
            'mensagens:marcarComoLidas',
            async (dados, callback) => {
                try {
                    const conversaId = obterConversaId(dados);

                    if (!conversaId) {
                        return responder(callback, {
                            sucesso: false,
                            mensagem: 'ID da conversa inválido.'
                        });
                    }

                    const participa = await validarParticipacao(
                        conversaId,
                        usuarioId
                    );

                    if (!participa) {
                        return responder(callback, {
                            sucesso: false,
                            mensagem: 'Conversa não encontrada ou acesso não autorizado.'
                        });
                    }

                    const quantidade =
                        await mensagemServices.marcarMensagensComoLidas(
                            conversaId,
                            usuarioId
                        );

                    const sala = `conversa:${conversaId}`;

                    // Avisa os outros participantes da conversa.

                    socket.to(sala).emit(
                        'mensagens:lidas',
                        {
                            conversa_id: conversaId,
                            usuario_id: usuarioId,
                            quantidade
                        }
                    );

                    return responder(callback, {
                        sucesso: true,
                        mensagem: 'Mensagens marcadas como lidas.',
                        quantidade
                    });

                } catch (erro) {
                    console.error(
                        'Erro ao marcar mensagens como lidas:',
                        erro
                    );

                    return responder(callback, {
                        sucesso: false,
                        mensagem: 'Não foi possível marcar as mensagens como lidas.'
                    });
                }
            }
        );

        // ==============================================
        // DESCONECTAR
        // ==============================================

        socket.on('disconnect', (motivo) => {
            console.log(
                `Usuário ${usuarioId} desconectado do chat. Motivo: ${motivo}`
            );
        });
    });
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    configurarChat
};
