const { conexao } = require('../connection/db.js');

const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const pedidoModel = require('../models/pedidoModel.js');
const pedidoStatusHistoricoModel = require('../models/pedidoStatusHistoricoModel.js');
const servicoModel = require('../models/servicoModel.js');
const enderecoModel = require('../models/enderecoModel.js');
const colaboradorModel = require('../models/colaboradorModel.js');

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
    if (id === undefined || id === null || String(id).trim() === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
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

    const formato = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;
    const partes = data.match(formato);

    if (!partes) {
        throw new ErroAplicacao(
            'A data deve seguir o formato YYYY-MM-DD HH:mm:ss.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const ano = Number(partes[1]);
    const mes = Number(partes[2]);
    const dia = Number(partes[3]);
    const hora = Number(partes[4]);
    const minuto = Number(partes[5]);
    const segundo = Number(partes[6]);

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

    return data;
}


function validarObservacoes(observacoes) {
    if (
        observacoes !== undefined &&
        observacoes !== null &&
        typeof observacoes !== 'string'
    ) {
        throw new ErroAplicacao('As observações devem ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    return observacoes?.trim() || null;
}

function validarDadosAcao(dados) {
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw new ErroAplicacao('Os dados do pedido são inválidos.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    return dados;
}

function validarValorTotal(valor) {
    const numero = Number(valor);

    if (!Number.isFinite(numero) || numero <= 0) {
        throw new ErroAplicacao('O valor informado deve ser maior que zero.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    return Number(numero.toFixed(2));
}

async function obterColaborador(usuarioId) {
    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuarioId);

    if (!colaborador) {
        throw new ErroAplicacao('Perfil de colaborador não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    return colaborador;
}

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
        throw new ErroAplicacao('Os dados do pedido são inválidos.', CODIGOS_ERRO.ERRO_VALIDACAO);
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
        throw new ErroAplicacao('Serviço não encontrado ou indisponível.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    const endereco = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        clienteId
    );

    if (!endereco) {
        throw new ErroAplicacao('Endereço não encontrado ou indisponível.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    const colaboradorId = validarId(
        servico.colaborador_id,
        'ID do colaborador inválido.'
    );

    let valorTotal = 0;

    if (servico.tipo_preco === 'fixo') {
        valorTotal = Number(servico.preco);

        if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
            throw new ErroAplicacao('O preço do serviço é inválido.', CODIGOS_ERRO.ERRO_VALIDACAO);
        }
    }

    const pedidoId = await executarTransacao(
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

            return id;
        }
    );

    return await pedidoModel.buscarPorId(pedidoId);
}

async function listarMeusPedidosCliente(usuarioId) {
    const clienteId = validarId(
        usuarioId,
        'ID do cliente inválido.'
    );

    return await pedidoModel.listarPorCliente(clienteId);
}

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
        throw new ErroAplicacao('Pedido não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    return pedido;
}

async function listarMeusPedidosColaborador(usuarioId) {
    const idUsuario = validarId(
        usuarioId,
        'ID do usuário inválido.'
    );

    const colaborador = await obterColaborador(idUsuario);

    return await pedidoModel.listarPorColaborador(colaborador.id);
}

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
        throw new ErroAplicacao('Pedido não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    return pedido;
}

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
        throw new ErroAplicacao('Tipo de usuário não autorizado.', CODIGOS_ERRO.NAO_AUTORIZADO);
    }

    return await pedidoStatusHistoricoModel.listarPorPedido(idPedido);
}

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
            throw new ErroAplicacao('Tipo de usuário não autorizado.', CODIGOS_ERRO.NAO_AUTORIZADO);
        }

        colaborador = await obterColaborador(idUsuario);
    }

    if (exigirCliente && tipoUsuario !== 'cliente') {
        throw new ErroAplicacao('Tipo de usuário não autorizado.', CODIGOS_ERRO.NAO_AUTORIZADO);
    }

    const pedidoIdAtualizado = await executarTransacao(
        async (conexaoTransacao) => {
            const pedido = await pedidoModel.buscarPorIdParaAtualizacao(
                idPedido,
                conexaoTransacao
            );

            if (!pedido) {
                throw new ErroAplicacao('Pedido não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
            }

            if (
                exigirColaborador &&
                Number(pedido.colaborador_id) !== Number(colaborador.id)
            ) {
                throw new ErroAplicacao('Pedido não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
            }

            if (
                exigirCliente &&
                Number(pedido.cliente_id) !== idUsuario
            ) {
                throw new ErroAplicacao('Pedido não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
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

            return idPedido;
        }
    );

    return await pedidoModel.buscarPorId(pedidoIdAtualizado);
}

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
