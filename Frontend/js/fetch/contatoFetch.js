
document.addEventListener('DOMContentLoaded', () => {

    // =========================================
    // ELEMENTOS
    // =========================================

    const formulario = document.getElementById('formContato');
    const campoMensagem = document.getElementById('mensagem');
    const contador = document.getElementById('contadorCaracteres');
    const status = document.getElementById('mensagemStatus');
    const botaoEnviar = formulario?.querySelector('button[type="submit"]');

    if (!formulario || !campoMensagem || !contador || !status || !botaoEnviar) {
        return;
    }

    // =========================================
    // CONTADOR DE CARACTERES
    // =========================================

    function atualizarContador() {
        contador.textContent = campoMensagem.value.length;
    }

    atualizarContador();

    // =========================================
    // MENSAGEM DE STATUS
    // =========================================

    function exibirStatus(mensagem, cor) {
        status.textContent = mensagem;
        status.style.color = cor;
    }

    function limparStatus() {
        status.textContent = '';
        status.style.color = '';
    }

    formulario.addEventListener('input', limparStatus);
    formulario.addEventListener('change', limparStatus);

    campoMensagem.addEventListener('input', atualizarContador);

    // =========================================
    // ENVIO DO FORMULÁRIO
    // =========================================

    formulario.addEventListener('submit', async event => {

        event.preventDefault();

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        const dados = Object.fromEntries(
            new FormData(formulario).entries()
        );

        botaoEnviar.disabled = true;

        const textoOriginal = botaoEnviar.textContent;
        botaoEnviar.textContent = 'Enviando...';

        try {

            const resultado = await window.contatoApi.enviarMensagemContato(dados);

            if (resultado.emailEnviado) {

                exibirStatus(
                    'Sua mensagem foi enviada com sucesso! Em breve entraremos em contato.',
                    '#198754'
                );

            } else {

                exibirStatus(
                    'Sua mensagem foi registrada com sucesso! Nossa equipe poderá consultá-la e entrará em contato.',
                    '#198754'
                );

            }

            formulario.reset();
            atualizarContador();

        } catch (erro) {

            console.error('Erro ao enviar formulário:', erro);

            exibirStatus(
                erro.message || 'Não foi possível enviar sua mensagem. Tente novamente.',
                '#DC3545'
            );

        } finally {

            botaoEnviar.disabled = false;
            botaoEnviar.textContent = textoOriginal;

        }

    });

});
