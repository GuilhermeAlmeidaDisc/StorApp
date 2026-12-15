
const { conexao } = require('../connection/db.js');

const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const pedidoModel = require('../models/pedidoModel.js');
const pedidoStatusHistoricoModel = require('../models/pedidoStatusHistoricoModel.js');
const servicoModel = require('../models/servicoModel.js');
const enderecoModel = require('../models/enderecoModel.js');
const colaboradorModel = require('../models/colaboradorModel.js');
const notificacaoServices = require('./notificacaoServices.js');

const {
    emitirNotificacao
} = require('../Server/socket/notificacaoSocket.js');

async function executarTransacao(callback) {
    const conexaoTransacao = await conexao.getConnection();

    let transacaoIniciada = false;
    let transacaoFinalizada = false;

    try {
        await conexaoTransacao.beginTransaction();
        transacaoIniciada = true;

        const resultado = await callback(conexaoTransacao);

        await conexaoTransacao.commit();
        transacaoFinalizada = true;

        return resultado;

    } catch (erro) {
        if (transacaoIniciada && !transacaoFinalizada) {
            try {
                await conexaoTransacao.rollback();
            } catch (erroRollback) {
                console.error('Erro ao executar rollback:', erroRollback);
            }
        }

        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

function validarId(id, campo = 'ID') {
    if (
        id === undefined ||
        id === null ||
        String(id).trim() === '' ||
        !Number.isInteger(Number(id)) ||
        Number(id) <= 0
    ) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}

function validarDataAgendada(data) {
    if (typeof data !== 'string') {
        throw new ErroAplicacao(
            'A data agendada deve ser informada como texto.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const formato = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/;
    const partes = data.match(formato);

    if (!partes) {
        throw new ErroAplicacao(
            'Informe uma data válida no formato YYYY-MM-DD HH:mm.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const [, anoTexto, mesTexto, diaTexto, horaTexto, minutoTexto, segundoTexto] = partes;

    const ano = Number(anoTexto);
    const mes = Number(mesTexto);
    const dia = Number(diaTexto);
    const hora = Number(horaTexto);
    const minuto = Number(minutoTexto);
    const segundo = Number(segundoTexto || 0);

    const dataObjeto = new Date(
        ano,
        mes - 1,
        dia,
        hora,
        minuto,
        segundo
    );

    const dataValida =
        dataObjeto.getFullYear() === ano &&
        dataObjeto.getMonth() === mes - 1 &&
        dataObjeto.getDate() === dia &&
        dataObjeto.getHours() === hora &&
        dataObjeto.getMinutes() === minuto &&
        dataObjeto.getSeconds() === segundo;

    if (!dataValida) {
        throw new ErroAplicacao(
            'A data ou o horário informado é inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (dataObjeto <= new Date()) {
        throw new ErroAplicacao(
            'A data agendada deve ser futura.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const pad = valor => String(valor).padStart(2, '0');

    return `${ano}-${pad(mes)}-${pad(dia)} ${pad(hora)}:${pad(minuto)}:${pad(segundo)}`;
}

function validarObservacoes(observacoes) {
    if (
        observacoes !== undefined &&
        observacoes !== null &&
        typeof observacoes !== 'string'
    ) {
        throw new ErroAplicacao(
            'As observações devem ser um texto.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const texto = observacoes?.trim() || null;

    if (texto && texto.length > 1000) {
        throw new ErroAplicacao(
            'As observações não podem ultrapassar 1000 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return texto;
}

function validarDadosAcao(dados) {
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw new ErroAplicacao(
            'Os dados do pedido são inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return dados;
}

function validarValorTotal(valor) {
    if (
        (typeof valor !== 'number' && typeof valor !== 'string') ||
        String(valor).trim() === ''
    ) {
        throw new ErroAplicacao(
            'Informe um valor válido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const numero = Number(valor);

    if (
        !Number.isFinite(numero) ||
        numero <= 0 ||
        numero > 99999999.99
    ) {
        throw new ErroAplicacao(
            'O valor deve ser maior que zero e compatível com o limite permitido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(numero.toFixed(2));
}

async function obterColaborador(usuarioId) {
    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuarioId);

    if (!colaborador) {
        throw new ErroAplicacao(
            'Perfil de colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return colaborador;
}

// Buscar o ID do usuário associado ao perfil do colaborador
async function obterUsuarioColaborador(colaboradorId, conexaoTransacao) {
    const [linhas] = await conexaoTransacao.execute(
        `SELECT usuario_id
         FROM colaboradores
         WHERE id = ?
         LIMIT 1`,
        [colaboradorId]
    );

    if (!linhas.length) {
        throw new ErroAplicacao(
            'Perfil de colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return validarId(
        linhas[0].usuario_id,
        'ID do usuário colaborador'
    );
}

// Criar notificação relacionada ao pedido
async function criarNotificacaoPedido(
    usuarioId,
    titulo,
    mensagem,
    pedidoId,
    conexaoTransacao
) {
    return await notificacaoServices.cadastrar(
        {
            usuario_id: usuarioId,
            tipo: 'pedido',
            titulo,
            mensagem,
            referencia_tipo: 'pedido',
            referencia_id: pedidoId
        },
        conexaoTransacao
    );
}

// Criar pedido
async function criarPedido(usuarioId, dados) {
    const clienteId = validarId(
        usuarioId,
        'ID do cliente inválido.'
    );

    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw new ErroAplicacao(
            'Os dados do pedido são inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const servicoId = validarId(
        dados.servico_id,
        'ID do serviço inválido.'
    );

    const enderecoId = validarId(
        dados.endereco_id,
        'ID do endereço inválido.'
    );

    const dataAgendada = validarDataAgendada(dados.data_agendada);
    const observacoes = validarObservacoes(dados.observacoes);

    const servico = await servicoModel.buscarAtivoPorId(servicoId);

    if (!servico) {
        throw new ErroAplicacao(
            'Serviço não encontrado ou indisponível.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const endereco = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        clienteId
    );

    if (!endereco) {
        throw new ErroAplicacao(
            'Endereço não encontrado ou indisponível.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const colaboradorId = validarId(
        servico.colaborador_id,
        'ID do colaborador inválido.'
    );

    let valorTotal = 0;

    if (servico.tipo_preco === 'fixo') {
        valorTotal = Number(pedido.valor_total);

        if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
            valorTotal = Number(servico.preco);
        }

        if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
            throw new ErroAplicacao(
                'O preço do serviço é inválido.',
                CODIGOS_ERRO.ERRO_VALIDACAO
            );
        }
    }

    const resultadoTransacao = await executarTransacao(
        async (conexaoTransacao) => {
            const id = await pedidoModel.cadastrar(
                {
                    cliente_id: clienteId,
                    colaborador_id: colaboradorId,
                    servico_id: servicoId,
                    endereco_id: enderecoId,
                    data_agendada: dataAgendada,
                    observacoes,
                    valor_total: valorTotal
                },
                conexaoTransacao
            );

            await pedidoStatusHistoricoModel.registrar(
                {
                    pedido_id: id,
                    status_anterior: null,
                    status_novo: 'pendente',
                    usuario_id: clienteId,
                    observacao: 'Pedido criado pelo cliente.'
                },
                conexaoTransacao
            );

            const colaboradorUsuarioId = await obterUsuarioColaborador(
                colaboradorId,
                conexaoTransacao
            );

            const notificacao = await criarNotificacaoPedido(
                colaboradorUsuarioId,
                'Novo pedido recebido',
                'Você recebeu um novo pedido de serviço.',
                id,
                conexaoTransacao
            );

            return {
                pedidoId: id,
                notificacao
            };
        }
    );

    // Emitir somente depois do COMMIT
    if (resultadoTransacao.notificacao) {
        emitirNotificacao(
            resultadoTransacao.notificacao.usuario_id,
            resultadoTransacao.notificacao
        );
    }

    return await pedidoModel.buscarPorId(
        resultadoTransacao.pedidoId
    );
}

// Listar pedidos do cliente
async function listarMeusPedidosCliente(usuarioId) {
    const clienteId = validarId(
        usuarioId,
        'ID do cliente inválido.'
    );

    return await pedidoModel.listarPorCliente(clienteId);
}

// Buscar pedido do cliente
async function buscarMeuPedidoCliente(usuarioId, pedidoId) {
    const clienteId = validarId(
        usuarioId,
        'ID do cliente inválido.'
    );

    const id = validarId(
        pedidoId,
        'ID do pedido inválido.'
    );

    const pedido = await pedidoModel.buscarPorIdDoCliente(
        id,
        clienteId
    );

    if (!pedido) {
        throw new ErroAplicacao(
            'Pedido não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return pedido;
}

// Listar pedidos do colaborador
async function listarMeusPedidosColaborador(usuarioId) {
    const idUsuario = validarId(
        usuarioId,
        'ID do usuário inválido.'
    );

    const colaborador = await obterColaborador(idUsuario);

    return await pedidoModel.listarPorColaborador(colaborador.id);
}

// Buscar pedido do colaborador
async function buscarMeuPedidoColaborador(usuarioId, pedidoId) {
    const idUsuario = validarId(
        usuarioId,
        'ID do usuário inválido.'
    );

    const idPedido = validarId(
        pedidoId,
        'ID do pedido inválido.'
    );

    const colaborador = await obterColaborador(idUsuario);

    const pedido = await pedidoModel.buscarPorIdDoColaborador(
        idPedido,
        colaborador.id
    );

    if (!pedido) {
        throw new ErroAplicacao(
            'Pedido não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return pedido;
}

// Listar histórico de status
async function listarHistoricoPedido(usuarioId, pedidoId, tipoUsuario) {
    const idUsuario = validarId(
        usuarioId,
        'ID do usuário inválido.'
    );

    const idPedido = validarId(
        pedidoId,
        'ID do pedido inválido.'
    );

    if (tipoUsuario === 'cliente') {
        await buscarMeuPedidoCliente(idUsuario, idPedido);

    } else if (tipoUsuario === 'colaborador') {
        await buscarMeuPedidoColaborador(idUsuario, idPedido);

    } else {
        throw new ErroAplicacao(
            'Tipo de usuário não autorizado.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    return await pedidoStatusHistoricoModel.listarPorPedido(idPedido);
}

// Executar transição de status
async function executarTransicao(
    usuarioId,
    pedidoId,
    tipoUsuario,
    statusEsperado,
    novoStatus,
    observacao,
    exigirColaborador = false,
    exigirCliente = false,
    valorInformado
) {
    const idUsuario = validarId(
        usuarioId,
        'ID do usuário inválido.'
    );

    const idPedido = validarId(
        pedidoId,
        'ID do pedido inválido.'
    );

    const textoObservacao = validarObservacoes(observacao);

    let colaborador = null;

    if (exigirColaborador) {
        if (tipoUsuario !== 'colaborador') {
            throw new ErroAplicacao(
                'Tipo de usuário não autorizado.',
                CODIGOS_ERRO.NAO_AUTORIZADO
            );
        }

        colaborador = await obterColaborador(idUsuario);
    }

    if (exigirCliente && tipoUsuario !== 'cliente') {
        throw new ErroAplicacao(
            'Tipo de usuário não autorizado.',
            CODIGOS_ERRO.NAO_AUTORIZADO
        );
    }

    const resultadoTransacao = await executarTransacao(
        async (conexaoTransacao) => {
            const pedido = await pedidoModel.buscarPorIdParaAtualizacao(
                idPedido,
                conexaoTransacao
            );

            if (!pedido) {
                throw new ErroAplicacao(
                    'Pedido não encontrado.',
                    CODIGOS_ERRO.NAO_ENCONTRADO
                );
            }

            if (
                exigirColaborador &&
                Number(pedido.colaborador_id) !== Number(colaborador.id)
            ) {
                throw new ErroAplicacao(
                    'Pedido não encontrado.',
                    CODIGOS_ERRO.NAO_ENCONTRADO
                );
            }

            if (
                exigirCliente &&
                Number(pedido.cliente_id) !== idUsuario
            ) {
                throw new ErroAplicacao(
                    'Pedido não encontrado.',
                    CODIGOS_ERRO.NAO_ENCONTRADO
                );
            }

            const statusPermitidos = Array.isArray(statusEsperado)
                ? statusEsperado
                : [statusEsperado];

            if (!statusPermitidos.includes(pedido.status)) {
                if (novoStatus === 'cancelado') {
                    throw new ErroAplicacao(
                        'Não é possível cancelar. O pedido precisa estar pendente ou aceito.',
                        CODIGOS_ERRO.ERRO_VALIDACAO
                    );
                }

                throw new ErroAplicacao(
                    `Não é possível realizar esta ação. O pedido precisa estar com status "${statusPermitidos[0]}".`,
                    CODIGOS_ERRO.ERRO_VALIDACAO
                );
            }

            let valorTotal;

            if (novoStatus === 'aceito') {
                const [servicos] = await conexaoTransacao.execute(
                    `SELECT tipo_preco, preco
                     FROM servicos
                     WHERE id = ?`,
                    [pedido.servico_id]
                );

                const servico = servicos[0];

                if (!servico) {
                    throw new ErroAplicacao(
                        'Serviço associado ao pedido não encontrado.',
                        CODIGOS_ERRO.NAO_ENCONTRADO
                    );
                }

                if (servico.tipo_preco === 'fixo') {
                    valorTotal = Number(servico.preco);

                    if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
                        throw new ErroAplicacao(
                            'O preço do serviço é inválido.',
                            CODIGOS_ERRO.ERRO_VALIDACAO
                        );
                    }

                } else {
                    if (
                        valorInformado === undefined ||
                        valorInformado === null
                    ) {
                        throw new ErroAplicacao(
                            'Informe o valor combinado para aceitar este pedido.',
                            CODIGOS_ERRO.ERRO_VALIDACAO
                        );
                    }

                    valorTotal = validarValorTotal(valorInformado);
                }
            }

            await pedidoModel.atualizarStatus(
                idPedido,
                novoStatus,
                conexaoTransacao,
                valorTotal
            );

            await pedidoStatusHistoricoModel.registrar(
                {
                    pedido_id: idPedido,
                    status_anterior: pedido.status,
                    status_novo: novoStatus,
                    usuario_id: idUsuario,
                    observacao: textoObservacao
                },
                conexaoTransacao
            );

            let destinatarioId;
            let titulo;
            let mensagem;

            if (novoStatus === 'cancelado') {
                destinatarioId = tipoUsuario === 'cliente'
                    ? await obterUsuarioColaborador(
                        pedido.colaborador_id,
                        conexaoTransacao
                    )
                    : validarId(pedido.cliente_id, 'ID do cliente');

            } else if (tipoUsuario === 'colaborador') {
                destinatarioId = validarId(
                    pedido.cliente_id,
                    'ID do cliente'
                );

            } else {
                destinatarioId = await obterUsuarioColaborador(
                    pedido.colaborador_id,
                    conexaoTransacao
                );
            }

            switch (novoStatus) {
                case 'aceito':
                    titulo = 'Pedido aceito';
                    mensagem = 'O colaborador aceitou seu pedido.';
                    break;

                case 'recusado':
                    titulo = 'Pedido recusado';
                    mensagem = 'O colaborador recusou seu pedido.';
                    break;

                case 'em_andamento':
                    titulo = 'Serviço iniciado';
                    mensagem = 'O colaborador iniciou a execução do serviço.';
                    break;

                case 'concluido':
                    titulo = 'Serviço concluído';
                    mensagem = 'O colaborador marcou seu serviço como concluído.';
                    break;

                case 'cancelado':
                    titulo = 'Pedido cancelado';
                    mensagem = tipoUsuario === 'cliente'
                        ? 'O cliente cancelou o pedido.'
                        : 'O colaborador cancelou o pedido.';
                    break;

                default:
                    titulo = 'Atualização do pedido';
                    mensagem = 'O status do seu pedido foi atualizado.';
            }

            const notificacao = await criarNotificacaoPedido(
                destinatarioId,
                titulo,
                mensagem,
                idPedido,
                conexaoTransacao
            );

            return {
                pedidoId: idPedido,
                notificacao
            };
        }
    );

    // Emitir somente depois do COMMIT
    if (resultadoTransacao.notificacao) {
        emitirNotificacao(
            resultadoTransacao.notificacao.usuario_id,
            resultadoTransacao.notificacao
        );
    }

    return await pedidoModel.buscarPorId(
        resultadoTransacao.pedidoId
    );
}

// Aceitar pedido
async function aceitarPedido(usuarioId, pedidoId, dados = {}) {
    dados = validarDadosAcao(dados);

    return await executarTransicao(
        usuarioId,
        pedidoId,
        'colaborador',
        'pendente',
        'aceito',
        dados.observacao,
        true,
        false,
        dados.valor_total
    );
}

// Recusar pedido
async function recusarPedido(usuarioId, pedidoId, dados = {}) {
    dados = validarDadosAcao(dados);

    return await executarTransicao(
        usuarioId,
        pedidoId,
        'colaborador',
        'pendente',
        'recusado',
        dados.observacao,
        true
    );
}

// Iniciar pedido
async function iniciarPedido(usuarioId, pedidoId, dados = {}) {
    dados = validarDadosAcao(dados);

    return await executarTransicao(
        usuarioId,
        pedidoId,
        'colaborador',
        'aceito',
        'em_andamento',
        dados.observacao,
        true
    );
}

// Concluir pedido
async function concluirPedido(usuarioId, pedidoId, dados = {}) {
    dados = validarDadosAcao(dados);

    return await executarTransicao(
        usuarioId,
        pedidoId,
        'colaborador',
        'em_andamento',
        'concluido',
        dados.observacao,
        true
    );
}

// Cancelar pedido
async function cancelarPedido(usuarioId, pedidoId, dados = {}) {
    dados = validarDadosAcao(dados);

    return await executarTransicao(
        usuarioId,
        pedidoId,
        'cliente',
        ['pendente', 'aceito'],
        'cancelado',
        dados.observacao,
        false,
        true
    );
}

module.exports = {
    criarPedido,
    listarMeusPedidosCliente,
    buscarMeuPedidoCliente,
    listarMeusPedidosColaborador,
    buscarMeuPedidoColaborador,
    listarHistoricoPedido,
    aceitarPedido,
    recusarPedido,
    iniciarPedido,
    concluirPedido,
    cancelarPedido
};
