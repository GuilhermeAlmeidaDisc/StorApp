
const { conexao } = require('../connection/db.js');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const { ErroAplicacao, CODIGOS_ERRO } = require('../Middleware/erros.js');

const usuarioModel = require('../models/usuarioModel.js');
const recuperacaoSenhaModel = require('../models/recuperacaoSenhaModel.js');
const emailServices = require('./emailServices.js');


// Executar operações dentro de uma transação
async function executarTransacao(callback) {
    const conexaoTransacao = await conexao.getConnection();

    let transacaoAtiva = false;

    try {
        await conexaoTransacao.beginTransaction();
        transacaoAtiva = true;

        const resultado = await callback(conexaoTransacao);

        await conexaoTransacao.commit();
        transacaoAtiva = false;

        return resultado;

    } catch (erro) {
        if (transacaoAtiva) {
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


// Validar e normalizar e-mail
function validarEmail(email) {
    if (
        typeof email !== 'string' ||
        !email.trim()
    ) {
        throw new ErroAplicacao(
            'Informe um e-mail válido.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return email.trim();
}


// Solicitar recuperação de senha
async function solicitarRecuperacao(email) {
    email = validarEmail(email);

    const mensagemPadrao = {
        mensagem: 'Se o e-mail estiver cadastrado, você receberá um código de recuperação.'
    };

    const usuario = await usuarioModel.buscarPorEmail(email);

    if (!usuario || Number(usuario.ativo) !== 1) {
        return mensagemPadrao;
    }

    const codigo = crypto.randomInt(100000, 1000000).toString();

    const codigoHash = await bcrypt.hash(codigo, 10);

    const expiraEm = new Date(Date.now() + 10 * 60 * 1000)
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');

    const recuperacaoId = await executarTransacao(
        async (conexaoTransacao) => {
            await recuperacaoSenhaModel.invalidarAnteriores(
                usuario.id,
                conexaoTransacao
            );

            return await recuperacaoSenhaModel.criar(
                usuario.id,
                codigoHash,
                expiraEm,
                conexaoTransacao
            );
        }
    );

    try {
        await emailServices.enviarCodigoRecuperacao(
            usuario.email,
            codigo
        );

    } catch (erro) {
        try {
            await recuperacaoSenhaModel.marcarComoUsado(
                recuperacaoId
            );

        } catch (erroAtualizacao) {
            console.error(
                'Erro ao invalidar código após falha no envio:',
                erroAtualizacao
            );
        }

        throw new ErroAplicacao(
            'Não foi possível enviar o e-mail de recuperação.',
            CODIGOS_ERRO.ERRO_INTERNO
        );
    }

    return mensagemPadrao;
}


// Redefinir senha
async function redefinirSenha(email, codigo, novaSenha, confirmarSenha) {
    email = validarEmail(email);

    if (
        typeof codigo !== 'string' ||
        !/^\d{6}$/.test(codigo)
    ) {
        throw new ErroAplicacao(
            'Código inválido ou expirado.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (
        typeof novaSenha !== 'string' ||
        typeof confirmarSenha !== 'string' ||
        !novaSenha ||
        !confirmarSenha
    ) {
        throw new ErroAplicacao(
            'Preencha todos os campos.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (novaSenha.length < 8) {
        throw new ErroAplicacao(
            'A senha deve possuir pelo menos 8 caracteres.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    if (novaSenha !== confirmarSenha) {
        throw new ErroAplicacao(
            'As senhas não coincidem.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const usuario = await usuarioModel.buscarPorEmail(email);

    if (!usuario || Number(usuario.ativo) !== 1) {
        throw new ErroAplicacao(
            'Código inválido ou expirado.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);

    const resultado = await executarTransacao(
        async (conexaoTransacao) => {
            const recuperacao =
                await recuperacaoSenhaModel.buscarUltimoParaAtualizar(
                    usuario.id,
                    conexaoTransacao
                );

            if (!recuperacao) {
                return {
                    sucesso: false
                };
            }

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

                return {
                    sucesso: false
                };
            }

            if (Number(recuperacao.tentativas) >= 5) {
                await recuperacaoSenhaModel.marcarComoUsadoNaTransacao(
                    recuperacao.id,
                    conexaoTransacao
                );

                return {
                    sucesso: false
                };
            }

            const codigoValido = await bcrypt.compare(
                codigo,
                recuperacao.codigo_hash
            );

            await recuperacaoSenhaModel.incrementarTentativasNaTransacao(
                recuperacao.id,
                conexaoTransacao
            );

            if (!codigoValido) {
                return {
                    sucesso: false
                };
            }

            await usuarioModel.atualizarSenhaNaTransacao(
                usuario.id,
                senhaHash,
                conexaoTransacao
            );

            await recuperacaoSenhaModel.marcarComoUsadoNaTransacao(
                recuperacao.id,
                conexaoTransacao
            );

            return {
                sucesso: true
            };
        }
    );

    if (!resultado.sucesso) {
        throw new ErroAplicacao(
            'Código inválido ou expirado.',
            CODIGOS_ERRO.ERRO_VALIDACAO
        );
    }

    return {
        mensagem: 'Senha redefinida com sucesso.'
    };
}


module.exports = {
    solicitarRecuperacao,
    redefinirSenha
};
