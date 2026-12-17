
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const api = window.painelColaboradorFetch;
    const avaliacoesApi = window.avaliacoesColaboradorFetch;
    const modoVisualizacao = new URLSearchParams(location.search).get("visualizar") === "1";

    const elementos = {
        sidebar: document.getElementById("headerNav"),
        btnMenuMobile: document.getElementById("btnMenuMobile"),
        btnFecharSidebar: document.getElementById("btnFecharSidebar"),
        sidebarOverlay: document.getElementById("sidebarOverlay"),
        btnSair: document.getElementById("btnSair"),
        nomeSidebar: document.getElementById("nomeColaboradorSidebar"),
        nomeHeader: document.getElementById("nomeColaboradorHeader"),
        btnNotificacoes: document.getElementById("btnNotificacoes"),
        painelNotificacoes: document.getElementById("painelNotificacoes"),
        indicadorNotificacoes: document.getElementById("indicadorNotificacoes"),
        totalNotificacoes: document.getElementById("totalNotificacoes"),
        btnMarcarTodasLidas: document.getElementById("btnMarcarTodasLidas"),
        listaNotificacoes: document.getElementById("listaNotificacoes"),
        mensagem: document.getElementById("mensagemFeedback"),
        media: document.getElementById("mediaAvaliacao"),
        estrelasMedia: document.getElementById("estrelasMedia"),
        totalAvaliacoes: document.getElementById("totalAvaliacoes"),
        lista: document.getElementById("listaAvaliacoes"),
        vazio: document.getElementById("avaliacoesVazio"),
        filtroNota: document.getElementById("filtroNota"),
        ordenacao: document.getElementById("ordenacaoAvaliacoes")
    };

    let avaliacoes = [];
    let notificacoes = [];

    const exemplos = [
        { id: 1, cliente_id: 12, nota: 5, comentario: "Excelente profissional! Serviço muito bem feito e atendimento impecável.", criado_em: "2026-12-10", servico_nome: "Manutenção residencial" },
        { id: 2, cliente_id: 18, nota: 4, comentario: "Gostei bastante do resultado. Recomendo!", criado_em: "2026-12-08", servico_nome: "Instalação" },
        { id: 3, cliente_id: 25, nota: 5, comentario: "Muito atencioso e pontual. Fiquei bastante satisfeito.", criado_em: "2026-12-05", servico_nome: "Reparo" },
        { id: 4, cliente_id: 31, nota: 3, comentario: "O serviço foi realizado, mas poderia ter sido melhor.", criado_em: "2026-12-02", servico_nome: "Manutenção" }
    ];

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caractere]);
    }

    function exibirMensagem(texto, tipo = "erro") {
        if (!elementos.mensagem) return;

        elementos.mensagem.textContent = texto;
        elementos.mensagem.className = `avaliacoes-feedback ${tipo}`;
        elementos.mensagem.hidden = false;
    }

    function ocultarMensagem() {
        if (elementos.mensagem) elementos.mensagem.hidden = true;
    }

    function formatarData(data) {
        if (!data) return "Data não informada";

        const valor = new Date(data);

        if (Number.isNaN(valor.getTime())) return "Data não informada";

        return valor.toLocaleDateString("pt-BR", { timeZone: "UTC" });
    }

    function obterDataOrdenacao(data) {
        const valor = new Date(data || 0).getTime();
        return Number.isNaN(valor) ? 0 : valor;
    }

    function obterNota(item) {
        const nota = Number(item.nota);
        return Number.isFinite(nota) && nota >= 1 && nota <= 5
            ? Math.round(nota)
            : 0;
    }

    function obterIdColaborador(perfil) {
        const usuario = perfil?.usuario || perfil?.dados?.usuario || perfil;
        const colaborador = perfil?.colaborador ||
            perfil?.dados?.colaborador ||
            usuario?.colaborador;

        const id = Number(
            colaborador?.id ||
            usuario?.colaborador_id ||
            perfil?.colaborador_id
        );

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("Não foi possível identificar seu perfil de colaborador.");
        }

        return id;
    }

    function obterNomePerfil(perfil) {
        const usuario = perfil?.usuario || perfil?.dados?.usuario || perfil;
        const colaborador = perfil?.colaborador ||
            perfil?.dados?.colaborador ||
            usuario?.colaborador;

        return colaborador?.nome ||
            colaborador?.nome_completo ||
            usuario?.nome ||
            usuario?.nome_completo ||
            "Colaborador";
    }

    function atualizarNomePerfil(nome) {
        if (elementos.nomeSidebar) elementos.nomeSidebar.textContent = nome;
        if (elementos.nomeHeader) elementos.nomeHeader.textContent = nome;
    }

    function atualizarResumo() {
        const total = avaliacoes.length;
        const notasValidas = avaliacoes.filter(item => obterNota(item) > 0);
        const quantidade = notasValidas.length;
        const media = quantidade
            ? notasValidas.reduce((soma, item) => soma + obterNota(item), 0) / quantidade
            : 0;

        if (elementos.media) {
            elementos.media.textContent = media.toFixed(1).replace(".", ",");
        }

        if (elementos.totalAvaliacoes) {
            elementos.totalAvaliacoes.textContent = total === 1
                ? "1 avaliação recebida"
                : `${total} avaliações recebidas`;
        }

        if (elementos.estrelasMedia) {
            elementos.estrelasMedia.innerHTML = Array.from({ length: 5 }, (_, indice) =>
                `<i class="${indice < Math.round(media) ? "fas" : "far"} fa-star"></i>`
            ).join("");
        }

        for (let nota = 1; nota <= 5; nota++) {
            const quantidadeNota = notasValidas.filter(item => obterNota(item) === nota).length;
            const barra = document.getElementById(`barraNota${nota}`);
            const contador = document.getElementById(`quantidadeNota${nota}`);

            if (contador) contador.textContent = quantidadeNota;
            if (barra) barra.style.width = quantidade ? `${quantidadeNota / quantidade * 100}%` : "0%";
        }
    }

    function obterAvaliacoesFiltradas() {
        const notaSelecionada = elementos.filtroNota?.value || "todas";
        const ordem = elementos.ordenacao?.value || "recentes";

        const resultado = avaliacoes.filter(item =>
            notaSelecionada === "todas" || obterNota(item) === Number(notaSelecionada)
        );

        resultado.sort((a, b) => {
            if (ordem === "antigas") {
                return obterDataOrdenacao(a.criado_em) - obterDataOrdenacao(b.criado_em);
            }

            if (ordem === "maiores") return obterNota(b) - obterNota(a);
            if (ordem === "menores") return obterNota(a) - obterNota(b);

            return obterDataOrdenacao(b.criado_em) - obterDataOrdenacao(a.criado_em);
        });

        return resultado;
    }

    function renderizarAvaliacoes() {
        if (!elementos.lista || !elementos.vazio) return;

        const resultado = obterAvaliacoesFiltradas();

        elementos.lista.innerHTML = "";
        elementos.lista.hidden = resultado.length === 0;
        elementos.vazio.hidden = resultado.length > 0;

        if (!resultado.length) return;

        elementos.lista.innerHTML = resultado.map(item => {
            const nota = obterNota(item);
            const cliente = item.cliente?.nome ||
                item.nome_cliente ||
                (item.cliente_id ? `Cliente #${escaparHTML(item.cliente_id)}` : "Cliente");
            const comentario = item.comentario || item.comentario_avaliacao;
            const servico = item.servico?.nome ||
                item.servico_nome ||
                item.nome_servico;

            return `
                <article class="avaliacao-item">
                    <div class="avaliacao-item-cabecalho">
                        <div class="avaliacao-cliente">
                            <div class="avaliacao-avatar">
                                <i class="fas fa-user"></i>
                            </div>
                            <div>
                                <strong>${escaparHTML(cliente)}</strong>
                                <span>${formatarData(item.criado_em || item.data_avaliacao)}</span>
                            </div>
                        </div>

                        <div class="avaliacao-item-nota" aria-label="${nota} de 5 estrelas">
                            ${Array.from({ length: 5 }, (_, indice) =>
                                `<i class="${indice < nota ? "fas" : "far"} fa-star"></i>`
                            ).join("")}
                            <strong>${nota}/5</strong>
                        </div>
                    </div>

                    <p class="avaliacao-comentario">
                        ${comentario
                            ? escaparHTML(comentario)
                            : "O cliente não deixou um comentário."}
                    </p>

                    ${servico ? `
                        <span class="avaliacao-servico">
                            <i class="fas fa-briefcase"></i>
                            ${escaparHTML(servico)}
                        </span>
                    ` : ""}
                </article>
            `;
        }).join("");
    }

    function fecharSidebar() {
        elementos.sidebar?.classList.remove("aberto");
        elementos.sidebarOverlay?.classList.remove("ativo");
        document.body.classList.remove("sidebar-aberta");
        elementos.btnMenuMobile?.setAttribute("aria-expanded", "false");
    }

    function abrirSidebar() {
        elementos.sidebar?.classList.add("aberto");
        elementos.sidebarOverlay?.classList.add("ativo");
        document.body.classList.add("sidebar-aberta");
        elementos.btnMenuMobile?.setAttribute("aria-expanded", "true");
    }

    function configurarSidebar() {
        elementos.btnMenuMobile?.addEventListener("click", () => {
            elementos.sidebar?.classList.contains("aberto")
                ? fecharSidebar()
                : abrirSidebar();
        });

        elementos.btnFecharSidebar?.addEventListener("click", fecharSidebar);
        elementos.sidebarOverlay?.addEventListener("click", fecharSidebar);

        window.addEventListener("resize", () => {
            if (window.innerWidth > 991) fecharSidebar();
        });
    }

    function fecharNotificacoes() {
        if (elementos.painelNotificacoes) {
            elementos.painelNotificacoes.hidden = true;
            elementos.painelNotificacoes.classList.remove("ativo");
        }

        elementos.btnNotificacoes?.setAttribute("aria-expanded", "false");
    }

    function abrirNotificacoes() {
        if (elementos.painelNotificacoes) {
            elementos.painelNotificacoes.hidden = false;
            elementos.painelNotificacoes.classList.add("ativo");
        }

        elementos.btnNotificacoes?.setAttribute("aria-expanded", "true");
    }

    function atualizarIndicadorNotificacoes() {
        const naoLidas = notificacoes.filter(item => !item.lida && !item.lida_em).length;

        if (elementos.indicadorNotificacoes) {
            elementos.indicadorNotificacoes.textContent = naoLidas > 9 ? "9+" : naoLidas;
            elementos.indicadorNotificacoes.hidden = naoLidas === 0;
        }

        if (elementos.totalNotificacoes) {
            elementos.totalNotificacoes.textContent = `${naoLidas} novas`;
        }

        if (elementos.btnMarcarTodasLidas) {
            elementos.btnMarcarTodasLidas.disabled = naoLidas === 0;
        }
    }

    function renderizarNotificacoes() {
        if (!elementos.listaNotificacoes) return;

        if (!notificacoes.length) {
            elementos.listaNotificacoes.innerHTML =
                '<p class="notificacoes-vazio">Nenhuma notificação no momento.</p>';
            atualizarIndicadorNotificacoes();
            return;
        }

        elementos.listaNotificacoes.innerHTML = notificacoes.map(item => {
            const lida = Boolean(item.lida || item.lida_em);

            return `
                <article class="notificacao-item ${lida ? "lida" : "nao-lida"}">
                    <div class="notificacao-conteudo">
                        <strong>${escaparHTML(item.titulo || "Notificação")}</strong>
                        <p>${escaparHTML(item.mensagem || item.conteudo || "")}</p>
                        ${item.criado_em ? `<small>${formatarData(item.criado_em)}</small>` : ""}
                    </div>
                    ${!lida && item.id ? `
                        <button type="button" class="btn-marcar-lida"
                            data-id="${escaparHTML(item.id)}"
                            aria-label="Marcar notificação como lida">
                            <i class="fas fa-check"></i>
                        </button>
                    ` : ""}
                </article>
            `;
        }).join("");

        atualizarIndicadorNotificacoes();
    }

    async function carregarNotificacoes() {
        if (modoVisualizacao) {
            notificacoes = [{
                id: 1,
                titulo: "Bem-vindo ao StorAPP",
                mensagem: "Aqui você acompanha as avaliações recebidas dos seus clientes.",
                lida: false
            }];

            renderizarNotificacoes();
            return;
        }

        if (!api?.buscarNotificacoesColaborador) return;

        try {
            const resposta = await api.buscarNotificacoesColaborador();
            notificacoes = Array.isArray(resposta)
                ? resposta
                : resposta.notificacoes || [];

            renderizarNotificacoes();
        } catch (erro) {
            console.error("Erro ao carregar notificações:", erro);
        }
    }

    async function marcarNotificacaoComoLida(id) {
        if (modoVisualizacao) {
            notificacoes = notificacoes.map(item =>
                String(item.id) === String(id) ? { ...item, lida: true } : item
            );

            renderizarNotificacoes();
            return;
        }

        if (!api?.marcarNotificacaoComoLida) return;

        try {
            await api.marcarNotificacaoComoLida(id);

            notificacoes = notificacoes.map(item =>
                String(item.id) === String(id) ? { ...item, lida: true } : item
            );

            renderizarNotificacoes();
        } catch (erro) {
            console.error("Erro ao marcar notificação:", erro);
        }
    }

    async function marcarTodasComoLidas() {
        const existemNaoLidas = notificacoes.some(item => !item.lida && !item.lida_em);
        if (!existemNaoLidas) return;

        if (!modoVisualizacao) {
            if (!api?.marcarTodasNotificacoesComoLidas) return;

            try {
                await api.marcarTodasNotificacoesComoLidas();
            } catch (erro) {
                console.error("Erro ao marcar notificações:", erro);
                return;
            }
        }

        notificacoes = notificacoes.map(item => ({ ...item, lida: true }));
        renderizarNotificacoes();
    }

    async function carregarPerfil() {
        if (modoVisualizacao) {
            atualizarNomePerfil("Carlos Oliveira");
            return null;
        }

        if (!api?.buscarPerfilColaborador) {
            atualizarNomePerfil("Colaborador");
            return null;
        }

        try {
            const perfil = await api.buscarPerfilColaborador();
            atualizarNomePerfil(obterNomePerfil(perfil));
            return perfil;
        } catch (erro) {
            console.error("Erro ao carregar perfil:", erro);
            atualizarNomePerfil("Colaborador");
            return null;
        }
    }

    async function carregarAvaliacoes() {
        if (!elementos.lista) return;

        if (modoVisualizacao) {
            avaliacoes = exemplos;
            atualizarResumo();
            renderizarAvaliacoes();
            return;
        }

        if (!avaliacoesApi?.listar) {
            elementos.lista.innerHTML = "";
            elementos.lista.hidden = true;
            elementos.vazio.hidden = false;
            exibirMensagem("Serviço de avaliações não encontrado.");
            return;
        }

        elementos.lista.hidden = false;
        elementos.vazio.hidden = true;
        elementos.lista.innerHTML = `
            <div class="avaliacoes-carregando">
                <i class="fas fa-spinner fa-spin"></i>
                <span>Carregando avaliações...</span>
            </div>
        `;

        try {
            const perfil = await carregarPerfil();
            const id = obterIdColaborador(perfil);
            const resposta = await avaliacoesApi.listar(id);

            avaliacoes = Array.isArray(resposta)
                ? resposta
                : resposta.avaliacoes || [];

            avaliacoes = avaliacoes.filter(item => obterNota(item) > 0);

            atualizarResumo();
            renderizarAvaliacoes();
            ocultarMensagem();
        } catch (erro) {
            avaliacoes = [];
            atualizarResumo();
            elementos.lista.innerHTML = "";
            elementos.lista.hidden = true;
            elementos.vazio.hidden = false;
            exibirMensagem(erro.message || "Não foi possível carregar as avaliações.");
        }
    }

    async function encerrarSessao() {
        if (modoVisualizacao) {
            window.location.href = "login.html";
            return;
        }

        try {
            if (api?.encerrarSessao) await api.encerrarSessao();
        } catch (erro) {
            console.error("Erro ao encerrar sessão:", erro);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("usuario");
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("usuario");
            window.location.href = "login.html";
        }
    }

    function configurarEventos() {
        elementos.filtroNota?.addEventListener("change", renderizarAvaliacoes);
        elementos.ordenacao?.addEventListener("change", renderizarAvaliacoes);

        elementos.btnNotificacoes?.addEventListener("click", () => {
            if (elementos.painelNotificacoes?.hidden) {
                abrirNotificacoes();
            } else {
                fecharNotificacoes();
            }
        });

        elementos.btnMarcarTodasLidas?.addEventListener("click", marcarTodasComoLidas);

        elementos.listaNotificacoes?.addEventListener("click", evento => {
            const botao = evento.target.closest(".btn-marcar-lida");
            if (botao) marcarNotificacaoComoLida(botao.dataset.id);
        });

        elementos.btnSair?.addEventListener("click", encerrarSessao);

        document.addEventListener("keydown", evento => {
            if (evento.key === "Escape") {
                fecharSidebar();
                fecharNotificacoes();
            }
        });
    }

    async function inicializar() {
        configurarSidebar();
        configurarEventos();
        atualizarNomePerfil("Carregando...");

        await Promise.all([
            carregarAvaliacoes(),
            carregarNotificacoes()
        ]);
    }

    inicializar();
});
