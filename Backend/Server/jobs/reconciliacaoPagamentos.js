
const pagamentoServices = require('../../services/pagamentoServices');

// ======================================================
// CONFIGURAÇÕES
// ======================================================

const INTERVALO_PADRAO = 5 * 60 * 1000;

const INTERVALO_RECONCILIACAO = Number(
    process.env.INTERVALO_RECONCILIACAO
) || INTERVALO_PADRAO;

let intervaloJob = null;
let executando = false;

// ======================================================
// EXECUTAR RECONCILIAÇÃO
// ======================================================

async function executarReconciliacao() {
    if (executando) {
        console.log(
            '[Reconciliação] A execução anterior ainda está em andamento.'
        );

        return;
    }

    executando = true;

    try {
        console.log(
            '[Reconciliação] Iniciando verificação de pagamentos.'
        );

        const resultado =
            await pagamentoServices.reconciliarPagamentosPendentes();

        if (
            !resultado ||
            typeof resultado !== 'object' ||
            !Number.isSafeInteger(resultado.total_verificado) ||
            resultado.total_verificado < 0 ||
            !Array.isArray(resultado.resultados)
        ) {
            throw new Error(
                'O serviço retornou um resultado inválido.'
            );
        }

        console.log(
            '[Reconciliação] Verificação concluída:',
            {
                total_verificado: resultado.total_verificado,
                resultados: resultado.resultados
            }
        );

        return resultado;

    } catch (erro) {
        console.error(
            '[Reconciliação] Erro durante a execução:',
            erro
        );

        return null;

    } finally {
        executando = false;
    }
}

// ======================================================
// INICIAR JOB AUTOMÁTICO
// ======================================================

async function iniciarJobReconciliacao() {
    if (intervaloJob) {
        console.log(
            '[Reconciliação] O job já está em execução.'
        );

        return;
    }

    if (
        !Number.isSafeInteger(INTERVALO_RECONCILIACAO) ||
        INTERVALO_RECONCILIACAO < 1000
    ) {
        throw new Error(
            'Intervalo de reconciliação inválido.'
        );
    }

    console.log(
        `[Reconciliação] Job automático iniciado. Intervalo: ${INTERVALO_RECONCILIACAO / 1000} segundos.`
    );

    // Executar a primeira verificação antes
    // de iniciar o intervalo periódico.
    await executarReconciliacao();

    // Verificar se o job não foi interrompido
    // durante a primeira execução.
    if (intervaloJob === null) {
        intervaloJob = setInterval(
            executarReconciliacao,
            INTERVALO_RECONCILIACAO
        );
    }
}

// ======================================================
// PARAR JOB AUTOMÁTICO
// ======================================================

function pararJobReconciliacao() {
    if (intervaloJob) {
        clearInterval(intervaloJob);

        intervaloJob = null;

        console.log(
            '[Reconciliação] Job automático interrompido.'
        );
    }
}

// ======================================================
// EXPORTAÇÕES
// ======================================================

module.exports = {
    iniciarJobReconciliacao,
    pararJobReconciliacao,
    executarReconciliacao
};
