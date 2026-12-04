
document.addEventListener("DOMContentLoaded", () => {
    // =========================
    // MENU RESPONSIVO
    // =========================

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            const aberto = navLinks.classList.toggle("open");

            menuToggle.setAttribute("aria-expanded", String(aberto));

            menuToggle.innerHTML = aberto
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';
        });
    }

    // =========================
    // ELEMENTOS
    // =========================

    const formBusca = document.getElementById("formBuscaServicos");
    const campoBusca = document.getElementById("campoBusca");

    const filtroCategoria = document.getElementById("filtroCategoria");
    const filtroAvaliacao = document.getElementById("filtroAvaliacao");
    const filtroDistancia = document.getElementById("filtroDistancia");
    const filtroDisponivel = document.getElementById("filtroDisponivel");

    const cards = Array.from(
        document.querySelectorAll(".professional-card")
    );

    const categorias = document.querySelectorAll(
        ".category-card[data-categoria]"
    );

    const estadoVazio = document.getElementById("estadoVazio");
    const contadorResultados = document.getElementById("contadorResultados");

    // =========================
    // FILTRAR PROFISSIONAIS
    // =========================

    function filtrarProfissionais() {
        const busca = campoBusca.value
            .trim()
            .toLocaleLowerCase("pt-BR");

        const categoria = filtroCategoria.value;
        const avaliacaoMinima = Number(filtroAvaliacao.value);
        const distanciaMaxima = Number(filtroDistancia.value);
        const somenteDisponiveis = filtroDisponivel.checked;

        let encontrados = 0;

        cards.forEach(card => {
            const nome = card.dataset.nome
                .toLocaleLowerCase("pt-BR");

            const categoriaCard = card.dataset.categoria;
            const avaliacao = Number(card.dataset.avaliacao);
            const distancia = Number(card.dataset.distancia);
            const disponivel = card.dataset.disponivel === "true";

            const correspondeBusca =
                !busca || nome.includes(busca);

            const correspondeCategoria =
                !categoria || categoriaCard === categoria;

            const correspondeAvaliacao =
                avaliacao >= avaliacaoMinima;

            const correspondeDistancia =
                distancia <= distanciaMaxima;

            const correspondeDisponibilidade =
                !somenteDisponiveis || disponivel;

            const mostrar =
                correspondeBusca &&
                correspondeCategoria &&
                correspondeAvaliacao &&
                correspondeDistancia &&
                correspondeDisponibilidade;

            card.hidden = !mostrar;

            if (mostrar) {
                encontrados++;
            }
        });

        if (estadoVazio) {
            estadoVazio.style.display =
                encontrados === 0 ? "block" : "none";
        }

        if (contadorResultados) {
            contadorResultados.innerHTML = `
                <i class="fa-solid fa-circle-check"></i>
                ${encontrados} ${
                    encontrados === 1
                        ? "profissional encontrado"
                        : "profissionais encontrados"
                }
            `;
        }
    }

    // Busca ao enviar o formulário
    if (formBusca) {
        formBusca.addEventListener("submit", event => {
            event.preventDefault();

            filtrarProfissionais();

            document.getElementById("profissionais").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    }

    // Busca enquanto o usuário digita
    if (campoBusca) {
        campoBusca.addEventListener("input", filtrarProfissionais);
    }

    // Atualizar resultados ao alterar filtros
    [
        filtroCategoria,
        filtroAvaliacao,
        filtroDistancia,
        filtroDisponivel
    ].forEach(elemento => {
        if (elemento) {
            elemento.addEventListener("change", filtrarProfissionais);
        }
    });

    // =========================
    // SELEÇÃO DE CATEGORIAS
    // =========================

    categorias.forEach(botao => {
        botao.addEventListener("click", () => {
            const categoria = botao.dataset.categoria;

            filtroCategoria.value =
                categoria === "Outros" ? "" : categoria;

            categorias.forEach(item => {
                item.classList.remove("active");
            });

            botao.classList.add("active");

            filtrarProfissionais();

            document.getElementById("profissionais").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
    });

    // =========================
    // FAVORITOS
    // =========================

    document.querySelectorAll(".favorite-button").forEach(botao => {
        botao.addEventListener("click", () => {
            const icone = botao.querySelector("i");
            const favoritado = botao.classList.toggle("favorited");

            icone.classList.toggle("fa-regular", !favoritado);
            icone.classList.toggle("fa-solid", favoritado);

            botao.setAttribute(
                "aria-pressed",
                String(favoritado)
            );
        });
    });

    // =========================
    // BOTÕES DE PERFIL
    // =========================

    document.querySelectorAll("[data-profissional]").forEach(botao => {
        botao.addEventListener("click", () => {
            const profissional = botao.dataset.profissional;

            alert(
                `Você selecionou ${profissional}.\n\n` +
                "Conecte este botão à página de perfil do profissional."
            );
        });
    });

    // =========================
    // LOGIN E CADASTRO
    // =========================

    const btnEntrar = document.getElementById("btnEntrar");
    const btnCadastrar = document.getElementById(
        "btnCadastrarProfissional"
    );

    if (btnEntrar) {
        btnEntrar.addEventListener("click", () => {
            window.location.href = "login.html";
        });
    }

    if (btnCadastrar) {
        btnCadastrar.addEventListener("click", () => {
            window.location.href = "cadastro-profissional.html";
        });
    }

    filtrarProfissionais();
});
