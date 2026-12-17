const { conexao } = require('../connection/db.js');

const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const disponibilidadeModel = require('../models/disponibilidadeModel.js');
const colaboradorModel = require('../models/colaboradorModel.js');

function validarId(id, campo = 'ID') {
    if (id === undefined || id === null || String(id).trim() === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}

function validarDias(dias) {
    if (!Array.isArray(dias)) {
        throw new ErroAplicacao(
            'Dias inválidos. Deve ser um array.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
    if (dias.includes(null) || dias.includes(undefined)) {
        throw new ErroAplicacao(
            'Dias inválidos. Não pode conter valores nulos ou indefinidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
    if (!dias.every(dia => typeof dia === 'string')) {
        throw new ErroAplicacao(
            'Dias inválidos. Todos os elementos devem ser strings.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
    if (!dias.every(dia => ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].includes(dia))) {
        throw new ErroAplicacao(
            'Dias inválidos. Deve conter apenas dias da semana válidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
    if (new Set(dias).size !== dias.length) {
        throw new ErroAplicacao(
            'Dias inválidos. Não pode conter dias duplicados.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }
}

async function listarPorColaborador(colaborador_id) {
    validarId(colaborador_id, 'ID do colaborador');

    const colaborador = await colaboradorModel.buscarPorId(colaborador_id);

    if (!colaborador) {
        throw new ErroAplicacao(
            'Colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return disponibilidadeModel.listarPorColaborador(colaborador_id);
}

async function listarMinhasDisponibilidades(usuario_id) {
    validarId(usuario_id, 'ID do usuário');
    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuario_id);
    if (!colaborador) {
        throw new ErroAplicacao('Perfil de colaborador não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }
    return disponibilidadeModel.listarPorColaborador(colaborador.id);
}

async function atualizarDisponibilidade(usuario_id, dias) {
    validarId(usuario_id, 'ID do usuário');
    validarDias(dias);

    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuario_id);

    if (!colaborador) {
        throw new ErroAplicacao(
            'Colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const conexaoTransacao = await conexao.getConnection();

    let transacaoIniciada = false;

    try{
        await conexaoTransacao.beginTransaction();
        transacaoIniciada = true;

        const sucesso = await disponibilidadeModel.atualizarDisponibilidade(colaborador.id, dias, conexaoTransacao);

        if (!sucesso) {
            throw new ErroAplicacao(
                'Falha ao atualizar a disponibilidade.',
                CODIGOS_ERRO.ERRO_INTERNO
            );
        }

        await conexaoTransacao.commit();
        transacaoIniciada = false;

        return { message: 'Disponibilidade atualizada com sucesso.'};

    } catch (erro) {
        if (transacaoIniciada) {
            await conexaoTransacao.rollback();
        }
        throw erro;
    } finally {
        conexaoTransacao.release();
    }
}

async function buscarPorColaboradorEDia(colaborador_id, dia_semana) {
    validarId(colaborador_id, 'ID do colaborador');
    validarDias([dia_semana]);

    const colaborador = await colaboradorModel.buscarPorId(colaborador_id);

    if (!colaborador) {
        throw new ErroAplicacao(
            'Colaborador não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const disponibilidade = await disponibilidadeModel.buscarPorColaboradorEDia(colaborador_id, dia_semana);

    if (!disponibilidade) {
        throw new ErroAplicacao(
            'Disponibilidade não encontrada para o dia especificado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return disponibilidade;
}

module.exports = {
    listarPorColaborador,
    listarMinhasDisponibilidades,
    atualizarDisponibilidade,
    buscarPorColaboradorEDia
};