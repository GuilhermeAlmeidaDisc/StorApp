const { conexao } = require('./connection/db');

async function testar() {
    try {
        const [resultado] = await conexao.execute(
            'SELECT 1 AS teste'
        );

        console.log('Conexão funcionando:', resultado);

    } catch (erro) {
        console.error('Erro no teste:', erro);

    } finally {
        await conexao.end();
    }
}

testar();