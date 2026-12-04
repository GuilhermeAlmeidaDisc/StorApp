
document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // ELEMENTOS
    // ========================================

    const btnEntrar = document.getElementById("btnEntrar");

    const loginModal = document.getElementById("loginModal");
    const cadastroModal = document.getElementById("cadastroModal");

    const formLogin = document.getElementById("formLogin");
    const formCadastro = document.getElementById("formCadastro");

    const abrirCadastro = document.getElementById("abrirCadastro");
    const voltarLogin = document.getElementById("voltarLogin");

    let ultimoElemento = null;

    // ========================================
    // ABRIR MODAL
    // ========================================

    function abrirModal(modal) {

        if (!modal) return;

        ultimoElemento = document.activeElement;

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        const primeiroCampo = modal.querySelector("input");

        if (primeiroCampo) {
            setTimeout(() => primeiroCampo.focus(), 200);
        }
    }

    // ========================================
    // FECHAR MODAL
    // ========================================

    function fecharModal(modal, formulario) {

        if (!modal) return;

        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");

        if (formulario) {
            formulario.reset();
        }

        // Restaura os campos de senha
        modal.querySelectorAll(".toggle-password").forEach(botao => {

            const campo = document.getElementById(
                botao.dataset.target
            );

            if (campo) {
                campo.type = "password";
            }

            botao.setAttribute("aria-label", "Mostrar senha");
            botao.setAttribute("aria-pressed", "false");

            botao.innerHTML = '<i class="fa-regular fa-eye"></i>';
        });

        document.body.style.overflow = "";

        if (ultimoElemento && ultimoElemento.isConnected) {
            ultimoElemento.focus();
        }
    }

    // ========================================
    // BOTÃO ENTRAR
    // ========================================

    if (btnEntrar) {
        btnEntrar.addEventListener("click", () => {
            abrirModal(loginModal);
        });
    }

    // ========================================
    // ALTERNAR LOGIN E CADASTRO
    // ========================================

    if (abrirCadastro) {

        abrirCadastro.addEventListener("click", (event) => {

            event.preventDefault();

            loginModal.classList.remove("active");
            loginModal.setAttribute("aria-hidden", "true");

            abrirModal(cadastroModal);
        });
    }

    if (voltarLogin) {

        voltarLogin.addEventListener("click", (event) => {

            event.preventDefault();

            cadastroModal.classList.remove("active");
            cadastroModal.setAttribute("aria-hidden", "true");

            abrirModal(loginModal);
        });
    }

    // ========================================
    // BOTÕES DE FECHAR
    // ========================================

    document.querySelectorAll(".custom-modal").forEach(modal => {

        const botaoFechar = modal.querySelector(".fechar");

        botaoFechar.addEventListener("click", () => {

            if (modal === loginModal) {
                fecharModal(loginModal, formLogin);
            }

            if (modal === cadastroModal) {
                fecharModal(cadastroModal, formCadastro);
            }
        });

        // Fecha clicando fora do conteúdo
        modal.addEventListener("click", (event) => {

            if (event.target === modal) {

                if (modal === loginModal) {
                    fecharModal(loginModal, formLogin);
                }

                if (modal === cadastroModal) {
                    fecharModal(cadastroModal, formCadastro);
                }
            }
        });
    });

    // ========================================
    // FECHAR COM ESC
    // ========================================

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {

            if (loginModal.classList.contains("active")) {
                fecharModal(loginModal, formLogin);
            }

            if (cadastroModal.classList.contains("active")) {
                fecharModal(cadastroModal, formCadastro);
            }
        }
    });

    // ========================================
    // MOSTRAR / OCULTAR SENHA
    // ========================================

    document.querySelectorAll(".toggle-password").forEach(botao => {

        botao.addEventListener("click", () => {

            const campo = document.getElementById(
                botao.dataset.target
            );

            if (!campo) return;

            const mostrar = campo.type === "password";

            campo.type = mostrar ? "text" : "password";

            botao.setAttribute(
                "aria-label",
                mostrar ? "Ocultar senha" : "Mostrar senha"
            );

            botao.setAttribute(
                "aria-pressed",
                String(mostrar)
            );

            botao.innerHTML = mostrar
                ? '<i class="fa-regular fa-eye-slash"></i>'
                : '<i class="fa-regular fa-eye"></i>';
        });
    });

});
