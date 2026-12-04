
const { conexao } = require('../connection/db.js');

const pedidoModel = require('../Model/pedidoModel.js');
const pedidoStatusHistoricoModel = require('../Model/pedidoStatusHistoricoModel.js');
const servicoModel = require('../Model/servicoModel.js');
const enderecoModel = require('../Model/enderecoModel.js');
const colaboradorModel = require('../Model/colaboradorModel.js');

// ==========================================
// CONTROLE DE TRANSAÇÕES
// ==========================================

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
                console.error('ERRO AO EXECUTAR ROLLBACK:', erroRollback);
            }
        }

        throw erro;

    } finally {
        conexaoTransacao.release();
    }
}

// ==========================================
// VALIDAÇÕES
// ==========================================

function validarId(id, mensagem) {
    const numero = Number(id);

    if (!Number.isInteger(numero) || numero <= 0) {
        throw new Error(mensagem);
    }

    return numero;
}

function validarDataAgendada(data) {
    if (!data) {
        throw new Error('A data agendada é obrigatória.');
    }

    const dataFormatada = String(data).replace(' ', 'T');
    const dataConvertida = new Date(dataFormatada);

    if (Number.isNaN(dataConvertida.getTime())) {
        throw new Error('A data agendada é inválida.');
    }

    if (dataConvertida <= new Date()) {
        throw new Error('A data agendada deve ser futura.');
    }

    return String(data).replace('T', ' ');
}

function validarObservacoes(observacoes) {
    if (
        observacoes !== undefined &&
        observacoes !== null &&
        typeof observacoes !== 'string'
    ) {
        throw new Error('As observações devem ser um texto.');
    }

    return observacoes || null;
}

function validarDadosAcao(dados) {
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw new Error('Os dados do pedido são inválidos.');
    }

    return dados;
}

function validarValorTotal(valor) {
    const numero = Number(valor);

    if (!Number.isFinite(numero) || numero <= 0) {
        throw new Error('O valor informado deve ser maior que zero.');
    }

    return Number(numero.toFixed(2));
}

async function obterColaborador(usuarioId) {
    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuarioId);

    if (!colaborador) {
        throw new Error('Perfil de colaborador não encontrado.');
    }

    return colaborador;
}

// ==========================================
// CRIAR PEDIDO
// ==========================================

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
        throw new Error('Os dados do pedido são inválidos.');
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
        throw new Error('Serviço não encontrado ou indisponível.');
    }

    const endereco = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        clienteId
    );

    if (!endereco) {
        throw new Error('Endereço não encontrado ou indisponível.');
    }

    const colaboradorId = validarId(
        servico.colaborador_id,
        'ID do colaborador inválido.'
    );

    let valorTotal = 0;

    if (servico.tipo_preco === 'fixo') {
        valorTotal = Number(servico.preco);

        if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
            throw new Error('O preço do serviço é inválido.');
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

// ==========================================
// CONSULTAS DO CLIENTE
// ==========================================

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
        throw new Error('Pedido não encontrado.');
    }

    return pedido;
}

// ==========================================
// CONSULTAS DO COLABORADOR
// ==========================================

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
        throw new Error('Pedido não encontrado.');
    }

    return pedido;
}

// ==========================================
// HISTÓRICO DO PEDIDO
// ==========================================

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
        throw new Error('Tipo de usuário não autorizado.');
    }

    return await pedidoStatusHistoricoModel.listarPorPedido(idPedido);
}

// ==========================================
// ALTERAÇÃO DE STATUS
// ==========================================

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
            throw new Error('Tipo de usuário não autorizado.');
        }

        colaborador = await obterColaborador(idUsuario);
    }

    if (exigirCliente && tipoUsuario !== 'cliente') {
        throw new Error('Tipo de usuário não autorizado.');
    }

    const pedidoIdAtualizado = await executarTransacao(
        async (conexaoTransacao) => {
            const pedido = await pedidoModel.buscarPorIdParaAtualizacao(
                idPedido,
                conexaoTransacao
            );

            if (!pedido) {
                throw new Error('Pedido não encontrado.');
            }

            if (
                exigirColaborador &&
                Number(pedido.colaborador_id) !== Number(colaborador.id)
            ) {
                throw new Error('Pedido não encontrado.');
            }

            if (
                exigirCliente &&
                Number(pedido.cliente_id) !== idUsuario
            ) {
                throw new Error('Pedido não encontrado.');
            }

            const statusPermitidos = Array.isArray(statusEsperado)
                ? statusEsperado
                : [statusEsperado];

            if (!statusPermitidos.includes(pedido.status)) {
                if (novoStatus === 'cancelado') {
                    throw new Error(
                        'Não é possível cancelar. O pedido precisa estar pendente ou aceito.'
                    );
                }

                throw new Error(
                    `Não é possível realizar esta ação. O pedido precisa estar com status "${statusEsperado}".`
                );
            }

            let valorTotal;

            // Ao aceitar, verificar o preço do serviço.
            if (novoStatus === 'aceito') {
                const [servicos] = await conexaoTransacao.execute(
                    `SELECT tipo_preco, preco
                     FROM servicos
                     WHERE id = ?`,
                    [pedido.servico_id]
                );

                const servico = servicos[0];

                if (!servico) {
                    throw new Error(
                        'Serviço associado ao pedido não encontrado.'
                    );
                }

                if (servico.tipo_preco === 'fixo') {
                    valorTotal = Number(servico.preco);

                    if (!Number.isFinite(valorTotal) || valorTotal <= 0) {
                        throw new Error('O preço do serviço é inválido.');
                    }

                } else {
                    if (
                        valorInformado === undefined ||
                        valorInformado === null
                    ) {
                        throw new Error(
                            'Informe o valor combinado para aceitar este pedido.'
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

// ==========================================
// ACEITAR PEDIDO
// ==========================================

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

// ==========================================
// RECUSAR PEDIDO
// ==========================================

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

// ==========================================
// INICIAR SERVIÇO
// ==========================================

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

// ==========================================
// CONCLUIR SERVIÇO
// ==========================================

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

// ==========================================
// CANCELAR PEDIDO
// ==========================================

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
