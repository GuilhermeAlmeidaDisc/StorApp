const { conexao } = require('../connection/db.js');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const usuarioModel = require('../Model/usuarioModel.js');
const recuperacaoSenhaModel = require('../Model/recuperacaoSenhaModel.js');
const emailServices = require('./emailServices.js');


async function solicitarRecuperacao(email) {
    if (!email) {
        throw new Error('Informe o e-mail.');
    }

    const usuario = await usuarioModel.buscarPorEmail(email);

    const mensagemPadrao = {
        mensagem: 'Se o e-mail estiver cadastrado, você receberá um código de recuperação.'
    };

    if (!usuario || usuario.ativo !== 1) {
        return mensagemPadrao;
    }

    // Gerar código numérico de 6 dígitos
    const codigo = crypto.randomInt(100000, 1000000).toString();

    // Proteger o código
    const codigoHash = await bcrypt.hash(codigo, 10);

    // Definir validade de 10 minutos
    const expiraEm = new Date(Date.now() + 10 * 60 * 1000)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');

    // Invalidar solicitações anteriores
    await recuperacaoSenhaModel.invalidarAnteriores(usuario.id);

    // Criar nova solicitação
    const recuperacaoId = await recuperacaoSenhaModel.criar(
        usuario.id,
        codigoHash,
        expiraEm
    );

    try {
        // Enviar código por e-mail
        await emailServices.enviarCodigoRecuperacao(
            usuario.email,
            codigo
        );

    } catch (erro) {
        // Invalidar código caso o envio falhe
        await recuperacaoSenhaModel.marcarComoUsado(
            recuperacaoId
        );

        throw erro;
    }

    return mensagemPadrao;
}


async function redefinirSenha(email, codigo, novaSenha, confirmarSenha) {
    if (!email || !codigo || !novaSenha || !confirmarSenha) {
        throw new Error('Preencha todos os campos.');
    }

    if (novaSenha.length < 8) {
        throw new Error('A senha deve possuir pelo menos 8 caracteres.');
    }

    if (novaSenha !== confirmarSenha) {
        throw new Error('As senhas não coincidem.');
    }

    // Buscar usuário
    const usuario = await usuarioModel.buscarPorEmail(email);

    if (!usuario || usuario.ativo !== 1) {
        throw new Error('Código inválido ou expirado.');
    }

    // Gerar hash antes de iniciar a transação
    const senhaHash = await bcrypt.hash(novaSenha, 10);

    let conexaoTransacao;
    let transacaoAtiva = false;

    try {
        // Obter conexão exclusiva
        conexaoTransacao = await conexao.getConnection();

        // Iniciar transação
        await conexaoTransacao.beginTransaction();
        transacaoAtiva = true;

        // Buscar e bloquear o código
        const recuperacao =
            await recuperacaoSenhaModel.buscarUltimoParaAtualizar(
                usuario.id,
                conexaoTransacao
            );

        if (!recuperacao) {
            throw new Error('Código inválido ou expirado.');
        }

        // Verificar expiração dentro da transação
        const expirado =
            await recuperacaoSenhaModel.codigoExpiradoNaTransacao(
                recuperacao.id,
                conexaoTransacao
            );

        if (expirado) {
            await recuperacaoSenhaModel.marcarComoUsadoNaTransacao(
                recuperacao.id,
                conexaoTransacao
            );

            await conexaoTransacao.commit();
            transacaoAtiva = false;

            throw new Error('Código inválido ou expirado.');
        }

        // Verificar limite de tentativas
        if (recuperacao.tentativas >= 5) {
            await recuperacaoSenhaModel.marcarComoUsadoNaTransacao(
                recuperacao.id,
                conexaoTransacao
            );

            await conexaoTransacao.commit();
            transacaoAtiva = false;

            throw new Error('Código inválido ou expirado.');
        }

        // Comparar código informado com o hash armazenado
        const codigoValido = await bcrypt.compare(
            codigo,
            recuperacao.codigo_hash
        );

        // Registrar tentativa
        await recuperacaoSenhaModel.incrementarTentativasNaTransacao(
            recuperacao.id,
            conexaoTransacao
        );

        // Código incorreto
        if (!codigoValido) {
            await conexaoTransacao.commit();
            transacaoAtiva = false;

            throw new Error('Código inválido ou expirado.');
        }

        // Atualizar senha usando a mesma conexão
        await usuarioModel.atualizarSenhaNaTransacao(
            usuario.id,
            senhaHash,
            conexaoTransacao
        );

        // Invalidar código de recuperação
        await recuperacaoSenhaModel.marcarComoUsadoNaTransacao(
            recuperacao.id,
            conexaoTransacao
        );

        // Confirmar todas as alterações
        await conexaoTransacao.commit();
        transacaoAtiva = false;

        return {
            mensagem: 'Senha redefinida com sucesso.'
        };

    } catch (erro) {
        // Desfazer alterações em caso de falha
        if (transacaoAtiva) {
            await conexaoTransacao.rollback();
        }

        throw erro;

    } finally {
        // Liberar conexão
        if (conexaoTransacao) {
            conexaoTransacao.release();
        }
    }
}
module.exports = {
    solicitarRecuperacao,
    redefinirSenha
};
