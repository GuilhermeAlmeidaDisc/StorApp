
const { conexao } = require('../connection/db.js');

// Criar mensagem de contato
async function criarMensagem(dados) {
    const { nome, email, assunto, mensagem } = dados;

    const [resultado] = await conexao.execute(
        `INSERT INTO mensagens_contato
            (nome, email, assunto, mensagem)
         VALUES (?, ?, ?, ?)`,
        [nome, email, assunto, mensagem]
    );

    return {
        id: resultado.insertId,
        nome,
        email,
        assunto,
        mensagem
    };
}

// Atualizar status do envio do e-mail
async function atualizarStatusEmail(id, enviado) {
    const [resultado] = await conexao.execute(
        `UPDATE mensagens_contato
         SET email_enviado = ?
         WHERE id = ?`,
        [enviado, id]
    );

    return resultado.affectedRows > 0;
}

module.exports = {
    criarMensagem,
    atualizarStatusEmail
};
