const menuToggle = document.getElementById("headerMenuToggle");
const headerNav = document.getElementById("headerNav");

if (menuToggle && headerNav) {
    menuToggle.addEventListener("click", () => {
        const aberto = headerNav.classList.toggle("ativo");

        menuToggle.setAttribute("aria-expanded", String(aberto));
        menuToggle.setAttribute(
            "aria-label",
            aberto ? "Fechar menu" : "Abrir menu"
        );

        menuToggle.textContent = aberto ? "✕" : "☰";
    });
}