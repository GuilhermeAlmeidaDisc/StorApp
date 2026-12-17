
const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const servicoModel = require('../models/servicoModel.js');
const colaboradorModel = require('../models/colaboradorModel.js');
const categoriaModel = require('../models/categoriaModel.js');

// Validar IDs
function validarId(id, campo = 'ID') {
    if (
        id === undefined ||
        id === null ||
        typeof id === 'boolean' ||
        typeof id === 'object' ||
        String(id).trim() === ''
    ) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const idNumerico = Number(id);

    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return idNumerico;
}

// Validar categoria
async function validarCategoria(categoriaId) {
    const id = validarId(categoriaId, 'ID da categoria');

    const categoria = await categoriaModel.buscarPorId(id);

    if (!categoria) {
        throw new ErroAplicacao(
            'Categoria não encontrada.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return categoria;
}

// Validar dados do serviço
function validarDadosServico(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao(
            'Dados do serviço inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const {
        categoria_id,
        titulo,
        descricao,
        tipo_preco,
        preco
    } = dados;

    const categoriaId = validarId(
        categoria_id,
        'ID da categoria'
    );

    if (typeof titulo !== 'string' || !titulo.trim()) {
        throw new ErroAplicacao(
            'O título do serviço é obrigatório.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (titulo.trim().length > 150) {
        throw new ErroAplicacao(
            'O título deve ter no máximo 150 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        descricao !== undefined &&
        descricao !== null &&
        typeof descricao !== 'string'
    ) {
        throw new ErroAplicacao(
            'A descrição deve ser um texto.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        typeof descricao === 'string' &&
        descricao.trim().length > 2000
    ) {
        throw new ErroAplicacao(
            'A descrição deve ter no máximo 2000 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const tiposPermitidos = ['fixo', 'hora', 'orcamento'];

    if (!tiposPermitidos.includes(tipo_preco)) {
        throw new ErroAplicacao(
            'Tipo de preço inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (tipo_preco === 'orcamento') {
        return {
            categoria_id: categoriaId,
            titulo: titulo.trim(),
            descricao: descricao?.trim() || null,
            tipo_preco,
            preco: null
        };
    }

    if (
        typeof preco === 'boolean' ||
        typeof preco === 'object' ||
        preco === undefined ||
        preco === null ||
        String(preco).trim() === ''
    ) {
        throw new ErroAplicacao(
            'Informe um preço válido e não negativo.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const precoNumerico = Number(preco);

    if (
        !Number.isFinite(precoNumerico) ||
        precoNumerico < 0
    ) {
        throw new ErroAplicacao(
            'Informe um preço válido e não negativo.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return {
        categoria_id: categoriaId,
        titulo: titulo.trim(),
        descricao: descricao?.trim() || null,
        tipo_preco,
        preco: precoNumerico
    };
}

// Buscar colaborador pelo usuário autenticado
async function obterColaborador(usuarioId) {
    const id = validarId(usuarioId, 'ID do usuário');
    let colaborador = await colaboradorModel.buscarPorUsuarioId(id);

    if (!colaborador) {
        try {
            await colaboradorModel.cadastrar({
                usuario_id: id,
                bio: null,
                cidade: null,
                uf: null
            });
        } catch (erro) {
            if (erro.code !== 'ER_DUP_ENTRY') throw erro;
        }

        colaborador = await colaboradorModel.buscarPorUsuarioId(id);
    }

    if (!colaborador) {
        throw new ErroAplicacao(
            'Não foi possível identificar seu perfil de colaborador. Entre em contato com o suporte.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return colaborador;
}

// Cadastrar serviço
async function cadastrarServico(usuarioId, dados) {
    const colaborador = await obterColaborador(usuarioId);

    const dadosValidados = validarDadosServico(dados);

    await validarCategoria(dadosValidados.categoria_id);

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

    const id = validarId(servicoId, 'ID do serviço');

    const servico = await servicoModel.buscarPorIdDoColaborador(
        id,
        colaborador.id
    );

    if (!servico) {
        throw new ErroAplicacao(
            'Serviço não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    return servico;
}

// Atualizar serviço próprio
async function atualizarMeuServico(usuarioId, servicoId, dados) {
    const colaborador = await obterColaborador(usuarioId);

    const id = validarId(servicoId, 'ID do serviço');

    const servicoExistente = await servicoModel.buscarPorIdDoColaborador(
        id,
        colaborador.id
    );

    if (!servicoExistente) {
        throw new ErroAplicacao(
            'Serviço não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    const dadosValidados = validarDadosServico(dados);

    await validarCategoria(dadosValidados.categoria_id);

    await servicoModel.atualizar(
        id,
        colaborador.id,
        dadosValidados
    );

    return await servicoModel.buscarPorIdDoColaborador(
        id,
        colaborador.id
    );
}

// Desativar serviço próprio
async function desativarMeuServico(usuarioId, servicoId) {
    const colaborador = await obterColaborador(usuarioId);

    const id = validarId(servicoId, 'ID do serviço');

    const servicoExistente = await servicoModel.buscarPorIdDoColaborador(
        id,
        colaborador.id
    );

    if (!servicoExistente) {
        throw new ErroAplicacao(
            'Serviço não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
    }

    if (Number(servicoExistente.ativo) === 0) {
        throw new ErroAplicacao(
            'Este serviço já está desativado.',
            CODIGOS_ERRO.CONFLITO
        );
    }

    await servicoModel.desativar(id, colaborador.id);

    return {
        id,
        mensagem: 'Serviço desativado com sucesso.'
    };
}

// Listar serviços disponíveis para clientes
async function listarServicosDisponiveis(filtros = {}) {
    if (!filtros || typeof filtros !== 'object' || Array.isArray(filtros)) {
        throw new ErroAplicacao(
            'Filtros inválidos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const categoriaId =
        filtros.categoriaId === undefined ||
        filtros.categoriaId === null ||
        filtros.categoriaId === ''
            ? null
            : validarId(filtros.categoriaId, 'ID da categoria');

    if (categoriaId !== null) {
        await validarCategoria(categoriaId);
    }

    const termo =
        filtros.termo === undefined || filtros.termo === null
            ? null
            : filtros.termo;

    if (termo !== null && typeof termo !== 'string') {
        throw new ErroAplicacao(
            'O termo de pesquisa deve ser um texto.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (termo !== null && termo.trim().length > 100) {
        throw new ErroAplicacao(
            'A pesquisa ultrapassou o limite de 100 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const limite = filtros.limite === undefined
        ? 20
        : Number(filtros.limite);

    const offset = filtros.offset === undefined
        ? 0
        : Number(filtros.offset);

    if (!Number.isInteger(limite) || limite < 1 || limite > 100) {
        throw new ErroAplicacao(
            'O limite deve estar entre 1 e 100.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (!Number.isInteger(offset) || offset < 0) {
        throw new ErroAplicacao(
            'O deslocamento é inválido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return await servicoModel.listarAtivos({
        categoriaId,
        termo: termo?.trim() || null,
        limite,
        offset
    });
}

// Buscar serviço disponível
async function buscarServicoDisponivel(servicoId) {
    const id = validarId(servicoId, 'ID do serviço');

    const servico = await servicoModel.buscarAtivoPorId(id);

    if (!servico) {
        throw new ErroAplicacao(
            'Serviço não encontrado.',
            CODIGOS_ERRO.NAO_ENCONTRADO
        );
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
