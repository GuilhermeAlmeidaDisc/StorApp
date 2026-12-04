
const servicoModel = require('../Model/servicoModel.js');
const colaboradorModel = require('../Model/colaboradorModel.js');

// Validar ID
function validarId(id, campo = 'ID') {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error(`${campo} inválido.`);
    }
}

// Validar dados de um serviço
function validarDadosServico(dados) {
    const {
        categoria_id,
        titulo,
        descricao,
        tipo_preco,
        preco
    } = dados;

    if (!Number.isInteger(categoria_id) || categoria_id <= 0) {
        throw new Error('Categoria inválida.');
    }

    if (typeof titulo !== 'string' || !titulo.trim()) {
        throw new Error('O título do serviço é obrigatório.');
    }

    if (titulo.trim().length > 150) {
        throw new Error('O título deve ter no máximo 150 caracteres.');
    }

    if (
        descricao !== undefined &&
        descricao !== null &&
        typeof descricao !== 'string'
    ) {
        throw new Error('A descrição deve ser um texto.');
    }

    const tiposPermitidos = ['fixo', 'hora', 'orcamento'];

    if (!tiposPermitidos.includes(tipo_preco)) {
        throw new Error('Tipo de preço inválido.');
    }

    if (tipo_preco === 'orcamento') {
        return {
            categoria_id,
            titulo: titulo.trim(),
            descricao: descricao?.trim() || null,
            tipo_preco,
            preco: null
        };
    }

    const precoNumerico = Number(preco);

    if (
        preco === undefined ||
        preco === null ||
        preco === '' ||
        !Number.isFinite(precoNumerico) ||
        precoNumerico < 0
    ) {
        throw new Error('Informe um preço válido e não negativo.');
    }

    return {
        categoria_id,
        titulo: titulo.trim(),
        descricao: descricao?.trim() || null,
        tipo_preco,
        preco: precoNumerico
    };
}

// Buscar colaborador pelo usuário autenticado
async function obterColaborador(usuarioId) {
    validarId(usuarioId, 'ID do usuário');

    const colaborador = await colaboradorModel.buscarPorUsuarioId(usuarioId);

    if (!colaborador) {
        throw new Error('Perfil de colaborador não encontrado.');
    }

    return colaborador;
}

// Cadastrar serviço
async function cadastrarServico(usuarioId, dados) {
    const colaborador = await obterColaborador(usuarioId);

    const dadosValidados = validarDadosServico(dados);

    const idServico = await servicoModel.cadastrar({
        ...dadosValidados,
        colaborador_id: colaborador.id
    });

    return await servicoModel.buscarPorIdDoColaborador(
        idServico,
        colaborador.id
    );
}

// Listar serviços do próprio colaborador
async function listarMeusServicos(usuarioId) {
    const colaborador = await obterColaborador(usuarioId);

    return await servicoModel.listarPorColaborador(colaborador.id);
}

// Consultar um serviço próprio
async function buscarMeuServico(usuarioId, servicoId) {
    const colaborador = await obterColaborador(usuarioId);

    validarId(servicoId, 'ID do serviço');

    const servico = await servicoModel.buscarPorIdDoColaborador(
        servicoId,
        colaborador.id
    );

    if (!servico) {
        throw new Error('Serviço não encontrado.');
    }

    return servico;
}

// Atualizar serviço próprio
async function atualizarMeuServico(usuarioId, servicoId, dados) {
    const colaborador = await obterColaborador(usuarioId);

    validarId(servicoId, 'ID do serviço');

    const servicoExistente = await servicoModel.buscarPorIdDoColaborador(
        servicoId,
        colaborador.id
    );

    if (!servicoExistente) {
        throw new Error('Serviço não encontrado.');
    }

    const dadosValidados = validarDadosServico(dados);

    await servicoModel.atualizar(
        servicoId,
        colaborador.id,
        dadosValidados
    );

    return await servicoModel.buscarPorIdDoColaborador(
        servicoId,
        colaborador.id
    );
}

// Desativar serviço próprio
async function desativarMeuServico(usuarioId, servicoId) {
    const colaborador = await obterColaborador(usuarioId);

    validarId(servicoId, 'ID do serviço');

    const servicoExistente = await servicoModel.buscarPorIdDoColaborador(
        servicoId,
        colaborador.id
    );

    if (!servicoExistente) {
        throw new Error('Serviço não encontrado.');
    }

    if (servicoExistente.ativo === 0) {
        throw new Error('Este serviço já está desativado.');
    }

    await servicoModel.desativar(servicoId, colaborador.id);

    return {
        id: servicoId,
        mensagem: 'Serviço desativado com sucesso.'
    };
}

// Listar serviços disponíveis para clientes
async function listarServicosDisponiveis(filtros = {}) {
    const categoriaId = filtros.categoriaId === undefined ||
        filtros.categoriaId === null ||
        filtros.categoriaId === ''
        ? null
        : Number(filtros.categoriaId);

    if (
        categoriaId !== null &&
        (!Number.isInteger(categoriaId) || categoriaId <= 0)
    ) {
        throw new Error('Categoria inválida.');
    }

    const termo = filtros.termo === undefined
        ? null
        : filtros.termo;

    if (termo !== null && typeof termo !== 'string') {
        throw new Error('O termo de pesquisa deve ser um texto.');
    }

    const limite = filtros.limite === undefined
        ? 20
        : Number(filtros.limite);

    const offset = filtros.offset === undefined
        ? 0
        : Number(filtros.offset);

    if (!Number.isInteger(limite) || limite < 1 || limite > 100) {
        throw new Error('O limite deve estar entre 1 e 100.');
    }

    if (!Number.isInteger(offset) || offset < 0) {
        throw new Error('O deslocamento é inválido.');
    }

    return await servicoModel.listarAtivos({
        categoriaId,
        termo: termo?.trim() || null,
        limite,
        offset
    });
}

// Consultar serviço disponível publicamente
async function buscarServicoDisponivel(servicoId) {
    validarId(servicoId, 'ID do serviço');

    const servico = await servicoModel.buscarAtivoPorId(servicoId);

    if (!servico) {
        throw new Error('Serviço não encontrado.');
    }

    return servico;
}

module.exports = {
    cadastrarServico,
    listarMeusServicos,
    buscarMeuServico,
    atualizarMeuServico,
    desativarMeuServico,
    listarServicosDisponiveis,
    buscarServicoDisponivel
};
