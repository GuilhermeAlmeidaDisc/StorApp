const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const enderecoModel = require('../models/enderecoModel.js');

function validarId(id, campo = 'ID') {
    if (id === undefined || id === null || String(id).trim() === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new ErroAplicacao(
            `${campo} inválido.`,
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return Number(id);
}

function validarDados(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new ErroAplicacao('Dados do endereço inválidos.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const {
        cep,
        rua,
        numero,
        complemento,
        bairro,
        cidade,
        uf
    } = dados;

    // CEP
    if (typeof cep !== 'string') {
        throw new ErroAplicacao('O CEP é obrigatório.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const cepNormalizado = cep.replace(/\D/g, '');

    if (!/^\d{8}$/.test(cepNormalizado)) {
        throw new ErroAplicacao('Informe um CEP válido com 8 dígitos.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    // Rua
    if (typeof rua !== 'string' || !rua.trim()) {
        throw new ErroAplicacao('A rua é obrigatória.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (rua.trim().length > 150) {
        throw new ErroAplicacao('A rua deve ter no máximo 150 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    // Número
    if (typeof numero !== 'string' && typeof numero !== 'number') {
        throw new ErroAplicacao('O número do endereço é obrigatório.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    const numeroNormalizado = String(numero).trim();

    if (!numeroNormalizado || numeroNormalizado.length > 10) {
        throw new ErroAplicacao('Informe um número válido com até 10 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    // Complemento
    if (
        complemento !== undefined &&
        complemento !== null &&
        typeof complemento !== 'string'
    ) {
        throw new ErroAplicacao('O complemento deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (complemento && complemento.trim().length > 80) {
        throw new ErroAplicacao('O complemento deve ter no máximo 80 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    // Bairro
    if (
        bairro !== undefined &&
        bairro !== null &&
        typeof bairro !== 'string'
    ) {
        throw new ErroAplicacao('O bairro deve ser um texto.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (bairro && bairro.trim().length > 80) {
        throw new ErroAplicacao('O bairro deve ter no máximo 80 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    // Cidade
    if (typeof cidade !== 'string' || !cidade.trim()) {
        throw new ErroAplicacao('A cidade é obrigatória.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    if (cidade.trim().length > 80) {
        throw new ErroAplicacao('A cidade deve ter no máximo 80 caracteres.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    // UF
    if (typeof uf !== 'string' || !/^[A-Za-z]{2}$/.test(uf.trim())) {
        throw new ErroAplicacao('Informe uma UF válida com 2 letras.', CODIGOS_ERRO.ERRO_VALIDACAO);
    }

    return {
        cep: cepNormalizado,
        rua: rua.trim(),
        numero: numeroNormalizado,
        complemento: complemento?.trim() || null,
        bairro: bairro?.trim() || null,
        cidade: cidade.trim(),
        uf: uf.trim().toUpperCase()
    };
}

async function cadastrarEndereco(usuarioId, dados) {
    validarId(usuarioId, 'ID do usuário');

    const dadosValidados = validarDados(dados);

    const id = await enderecoModel.cadastrar({
        ...dadosValidados,
        usuario_id: usuarioId
    });

    return await enderecoModel.buscarPorIdDoUsuario(id, usuarioId);
}

async function listarMeusEnderecos(usuarioId) {
    validarId(usuarioId, 'ID do usuário');

    return await enderecoModel.listarPorUsuario(usuarioId);
}

async function buscarMeuEndereco(usuarioId, enderecoId) {
    validarId(usuarioId, 'ID do usuário');
    validarId(enderecoId, 'ID do endereço');

    const endereco = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        usuarioId
    );

    if (!endereco) {
        throw new ErroAplicacao('Endereço não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    return endereco;
}

async function atualizarMeuEndereco(usuarioId, enderecoId, dados) {
    validarId(usuarioId, 'ID do usuário');
    validarId(enderecoId, 'ID do endereço');

    const enderecoExistente = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        usuarioId
    );

    if (!enderecoExistente) {
        throw new ErroAplicacao('Endereço não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    const dadosValidados = validarDados(dados);

    await enderecoModel.atualizar(
        enderecoId,
        usuarioId,
        dadosValidados
    );

    return await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        usuarioId
    );
}

async function desativarMeuEndereco(usuarioId, enderecoId) {
    validarId(usuarioId, 'ID do usuário');
    validarId(enderecoId, 'ID do endereço');

    const enderecoExistente = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        usuarioId
    );

    if (!enderecoExistente) {
        throw new ErroAplicacao('Endereço não encontrado.', CODIGOS_ERRO.NAO_ENCONTRADO);
    }

    await enderecoModel.desativar(enderecoId, usuarioId);

    return {
        id: enderecoId,
        mensagem: 'Endereço desativado com sucesso.'
    };
}

module.exports = {
    cadastrarEndereco,
    listarMeusEnderecos,
    buscarMeuEndereco,
    atualizarMeuEndereco,
    desativarMeuEndereco
};
