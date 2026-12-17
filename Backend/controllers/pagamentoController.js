const pagamentoServices = require('../services/pagamentoServices.js');

const { tratarErro } = require('../Middleware/tratarErro.js');


async function criarPagamento(req, res) {
    try {
        const {
            pedido_id,
            metodo,
            idempotency_key,
            payer,
            token,
            payment_method_id,
            installments,
            issuer_id
        } = req.body;

        const cliente_id = req.usuario.id;

        const resultado = await pagamentoServices.criarPagamento(
            {
                pedido_id,
                metodo,
                idempotency_key,
                payer,
                token,
                payment_method_id,
                installments,
                issuer_id
            },
            Number(cliente_id)
        );

        const pagamentoReutilizado = resultado.reutilizado === true;

        return res.status(pagamentoReutilizado ? 200 : 201).json({
            sucesso: true,
            mensagem: pagamentoReutilizado
                ? 'Pagamento existente recuperado com sucesso.'
                : 'Pagamento criado com sucesso.',
            resultado
        });

    } catch (erro) {
        tratarErro(erro, res);
    }
}


module.exports = {
    criarPagamento
};
