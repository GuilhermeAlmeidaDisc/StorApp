document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formContato");
    const campoMensagem = document.getElementById("mensagem");
    const contador = document.getElementById("contadorCaracteres");
    const status = document.getElementById("mensagemStatus");

    if (!formulario || !campoMensagem || !contador || !status) {
        return;
    }

    campoMensagem.addEventListener("input", () => {
        contador.textContent = campoMensagem.value.length;
    });

    formulario.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        status.textContent =
            "Formulário validado! O envio real ainda precisa ser configurado.";

        status.style.color = "#A56D00";
    });
});