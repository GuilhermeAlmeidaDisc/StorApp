
document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const api = window.painelColaboradorFetch;
    const disponibilidadeApi = window.disponibilidadeColaboradorFetch;
    const modoVisualizacao = new URLSearchParams(location.search).get("visualizar") === "1";

    const elementos = {
        sidebar: document.getElementById("sidebar"),
        btnMenuMobile: document.getElementById("btnMenuMobile"),
        btnFecharSidebar: document.getElementById("btnFecharSidebar"),
        sidebarOverlay: document.getElementById("sidebarOverlay"),
        btnSair: document.getElementById("btnSair"),
        btnNotificacoes: document.getElementById("btnNotificacoes"),
        painelNotificacoes: document.getElementById("painelNotificacoes"),
        indicadorNotificacoes: document.getElementById("indicadorNotificacoes"),
        totalNotificacoes: document.getElementById("totalNotificacoes"),
        btnMarcarTodasLidas: document.getElementById("btnMarcarTodasLidas"),
        listaNotificacoes: document.getElementById("listaNotificacoes"),
        form: document.getElementById("formDisponibilidade"),
        mensagem: document.getElementById("mensagemFeedback"),
        totalDisponiveis: document.getElementById("totalDiasDisponiveis"),
        totalIndisponiveis: document.getElementById("totalDiasIndisponiveis"),
        btnSelecionarTodos: document.getElementById("btnSelecionarTodos"),
        btnSalvar: document.getElementById("btnSalvarDisponibilidade")
    };

    const listaDias = [...document.querySelectorAll('input[name="dias"]')];
    const diasValidos = listaDias.map(input => input.value);
    const diasMock = ["segunda", "terca", "quarta", "quinta", "sexta"];

    let notificacoes = [];

    function exibirMensagem(texto, tipo = "sucesso") {
        if (!elementos.mensagem) return;

        elementos.mensagem.textContent = texto;
        elementos.mensagem.className = `disponibilidade-feedback ${tipo}`;
        elementos.mensagem.hidden = false;
    }

    function ocultarMensagem() {
        if (elementos.mensagem) {
            elementos.mensagem.hidden = true;
        }
    }

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[caractere]);
    }

    function obterDiasSelecionados() {
        return listaDias
            .filter(input => input.checked)
            .map(input => input.value);
    }

    function atualizarResumo() {
        const total = obterDiasSelecionados().length;

        if (elementos.totalDisponiveis) {
            elementos.totalDisponiveis.textContent = total;
        }

        if (elementos.totalIndisponiveis) {
            elementos.totalIndisponiveis.textContent = 7 - total;
        }

        if (elementos.btnSelecionarTodos) {
            const todosSelecionados = total === listaDias.length;
            elementos.btnSelecionarTodos.textContent = todosSelecionados
                ? "Desmarcar todos"
                : "Selecionar todos";
        }
    }

    function atualizarSelecao(dias = []) {
        listaDias.forEach(input => {
            input.checked = dias.includes(input.value);
        });

        atualizarResumo();
    }

    function obterIdColaborador() {
        let usuario = {};

        try {
            usuario = JSON.parse(
                localStorage.getItem("usuario") ||
                sessionStorage.getItem("usuario") ||
                "{}"
            );
        } catch {
            throw new Error("Não foi possível identificar sua sessão.");
        }

        const id = Number(usuario.colaborador?.id || usuario.colaborador_id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("Não foi possível identificar seu perfil de colaborador.");
        }

        return id;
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

        document.addEventListener("keydown", evento => {
            if (evento.key === "Escape") {
                fecharSidebar();
                fecharNotificacoes();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 991) fecharSidebar();
        });
    }

    function fecharNotificacoes() {
        elementos.painelNotificacoes?.classList.remove("ativo");
        elementos.btnNotificacoes?.setAttribute("aria-expanded", "false");
    }

    function abrirNotificacoes() {
        elementos.painelNotificacoes?.classList.add("ativo");
        elementos.btnNotificacoes?.setAttribute("aria-expanded", "true");
    }

    function atualizarIndicadorNotificacoes() {
        const naoLidas = notificacoes.filter(item => !item.lida).length;

        if (elementos.indicadorNotificacoes) {
            elementos.indicadorNotificacoes.textContent = naoLidas;
            elementos.indicadorNotificacoes.hidden = naoLidas === 0;
        }

        if (elementos.totalNotificacoes) {
            elementos.totalNotificacoes.textContent = `${naoLidas} não lidas`;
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

        elementos.listaNotificacoes.innerHTML = notificacoes.map(item => `
            <article class="notificacao-item ${item.lida ? "lida" : "nao-lida"}">
                <div class="notificacao-conteudo">
                    <strong>${escaparHTML(item.titulo || "Notificação")}</strong>
                    <p>${escaparHTML(item.mensagem || item.conteudo || "")}</p>
                    ${item.criado_em ? `<small>${escaparHTML(new Date(item.criado_em).toLocaleString("pt-BR"))}</small>` : ""}
                </div>
                ${!item.lida ? `
                    <button type="button" class="btn-marcar-lida"
                        data-id="${escaparHTML(item.id)}"
                        aria-label="Marcar notificação como lida">
                        <i class="fas fa-check"></i>
                    </button>
                ` : ""}
            </article>
        `).join("");

        atualizarIndicadorNotificacoes();
    }

    async function carregarNotificacoes() {
        if (modoVisualizacao) {
            notificacoes = [
                {
                    id: 1,
                    titulo: "Bem-vindo ao StorAPP",
                    mensagem: "Gerencie seus dias disponíveis nesta página.",
                    lida: false
                }
            ];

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
        if (!notificacoes.some(item => !item.lida)) return;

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

    async function carregarDisponibilidade() {
        if (modoVisualizacao) {
            atualizarSelecao(diasMock);
            return;
        }

        if (!disponibilidadeApi?.listar) {
            exibirMensagem("Serviço de disponibilidade não encontrado.", "erro");
            return;
        }

        try {
            const id = obterIdColaborador();
            const resposta = await disponibilidadeApi.listar(id);
            const dados = Array.isArray(resposta)
                ? resposta
                : resposta.disponibilidades || [];

            const dias = dados
                .map(item => typeof item === "string" ? item : item.dia_semana)
                .filter(dia => diasValidos.includes(dia));

            atualizarSelecao([...new Set(dias)]);
        } catch (erro) {
            exibirMensagem(erro.message || "Não foi possível carregar sua disponibilidade.", "erro");
        }
    }

    async function salvarDisponibilidade(evento) {
        evento.preventDefault();

        const dias = obterDiasSelecionados();
        const botao = elementos.btnSalvar;

        if (modoVisualizacao) {
            exibirMensagem("Disponibilidade atualizada no modo de visualização.");
            return;
        }

        if (!disponibilidadeApi?.atualizar) {
            exibirMensagem("Serviço de disponibilidade não encontrado.", "erro");
            return;
        }

        if (botao) {
            botao.disabled = true;
            botao.textContent = "Salvando...";
        }

        try {
            await disponibilidadeApi.atualizar({ dias });
            exibirMensagem("Disponibilidade salva com sucesso.");
        } catch (erro) {
            exibirMensagem(erro.message || "Não foi possível salvar sua disponibilidade.", "erro");
        } finally {
            if (botao) {
                botao.disabled = false;
                botao.textContent = "Salvar disponibilidade";
            }
        }
    }

    async function encerrarSessao() {
        if (modoVisualizacao) {
            window.location.href = "login.html";
            return;
        }

        if (!api?.encerrarSessao) {
            localStorage.removeItem("token");
            localStorage.removeItem("usuario");
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("usuario");
            window.location.href = "login.html";
            return;
        }

        try {
            await api.encerrarSessao();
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
        listaDias.forEach(input => {
            input.addEventListener("change", () => {
                atualizarResumo();
                ocultarMensagem();
            });
        });

        elementos.btnSelecionarTodos?.addEventListener("click", () => {
            const todosSelecionados = listaDias.every(input => input.checked);

            atualizarSelecao(
                todosSelecionados ? [] : diasValidos
            );

            ocultarMensagem();
        });

        elementos.form?.addEventListener("submit", salvarDisponibilidade);

        elementos.btnNotificacoes?.addEventListener("click", () => {
            const aberto = elementos.painelNotificacoes?.classList.contains("ativo");

            if (aberto) {
                fecharNotificacoes();
            } else {
                abrirNotificacoes();
            }
        });

        elementos.btnMarcarTodasLidas?.addEventListener("click", marcarTodasComoLidas);

        elementos.listaNotificacoes?.addEventListener("click", evento => {
            const botao = evento.target.closest(".btn-marcar-lida");
            if (botao) marcarNotificacaoComoLida(botao.dataset.id);
        });

        elementos.btnSair?.addEventListener("click", encerrarSessao);
    }

    function inicializar() {
        configurarSidebar();
        configurarEventos();
        atualizarResumo();
        carregarDisponibilidade();
        carregarNotificacoes();
    }

    inicializar();
});
