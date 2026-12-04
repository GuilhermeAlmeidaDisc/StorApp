
const enderecoModel = require('../Model/enderecoModel.js');

// Validar ID
function validarId(id, campo = 'ID') {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error(`${campo} inválido.`);
    }
}

// Validar e normalizar os dados do endereço
function validarDados(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw new Error('Dados do endereço inválidos.');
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
        throw new Error('O CEP é obrigatório.');
    }

    const cepNormalizado = cep.replace(/\D/g, '');

    if (!/^\d{8}$/.test(cepNormalizado)) {
        throw new Error('Informe um CEP válido com 8 dígitos.');
    }

    // Rua
    if (typeof rua !== 'string' || !rua.trim()) {
        throw new Error('A rua é obrigatória.');
    }

    if (rua.trim().length > 150) {
        throw new Error('A rua deve ter no máximo 150 caracteres.');
    }

    // Número
    if (typeof numero !== 'string' && typeof numero !== 'number') {
        throw new Error('O número do endereço é obrigatório.');
    }

    const numeroNormalizado = String(numero).trim();

    if (!numeroNormalizado || numeroNormalizado.length > 10) {
        throw new Error('Informe um número válido com até 10 caracteres.');
    }

    // Complemento
    if (
        complemento !== undefined &&
        complemento !== null &&
        typeof complemento !== 'string'
    ) {
        throw new Error('O complemento deve ser um texto.');
    }

    if (complemento && complemento.trim().length > 80) {
        throw new Error('O complemento deve ter no máximo 80 caracteres.');
    }

    // Bairro
    if (
        bairro !== undefined &&
        bairro !== null &&
        typeof bairro !== 'string'
    ) {
        throw new Error('O bairro deve ser um texto.');
    }

    if (bairro && bairro.trim().length > 80) {
        throw new Error('O bairro deve ter no máximo 80 caracteres.');
    }

    // Cidade
    if (typeof cidade !== 'string' || !cidade.trim()) {
        throw new Error('A cidade é obrigatória.');
    }

    if (cidade.trim().length > 80) {
        throw new Error('A cidade deve ter no máximo 80 caracteres.');
    }

    // UF
    if (typeof uf !== 'string' || !/^[A-Za-z]{2}$/.test(uf.trim())) {
        throw new Error('Informe uma UF válida com 2 letras.');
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

// Cadastrar endereço
async function cadastrarEndereco(usuarioId, dados) {
    validarId(usuarioId, 'ID do usuário');

    const dadosValidados = validarDados(dados);

    const id = await enderecoModel.cadastrar({
        ...dadosValidados,
        usuario_id: usuarioId
    });

    return await enderecoModel.buscarPorIdDoUsuario(id, usuarioId);
}

// Listar endereços do cliente
async function listarMeusEnderecos(usuarioId) {
    validarId(usuarioId, 'ID do usuário');

    return await enderecoModel.listarPorUsuario(usuarioId);
}

// Buscar endereço próprio
async function buscarMeuEndereco(usuarioId, enderecoId) {
    validarId(usuarioId, 'ID do usuário');
    validarId(enderecoId, 'ID do endereço');

    const endereco = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        usuarioId
    );

    if (!endereco) {
        throw new Error('Endereço não encontrado.');
    }

    return endereco;
}

// Atualizar endereço próprio
async function atualizarMeuEndereco(usuarioId, enderecoId, dados) {
    validarId(usuarioId, 'ID do usuário');
    validarId(enderecoId, 'ID do endereço');

    const enderecoExistente = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        usuarioId
    );

    if (!enderecoExistente) {
        throw new Error('Endereço não encontrado.');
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

// Desativar endereço próprio
async function desativarMeuEndereco(usuarioId, enderecoId) {
    validarId(usuarioId, 'ID do usuário');
    validarId(enderecoId, 'ID do endereço');

    const enderecoExistente = await enderecoModel.buscarPorIdDoUsuario(
        enderecoId,
        usuarioId
    );

    if (!enderecoExistente) {
        throw new Error('Endereço não encontrado.');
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
