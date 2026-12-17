
document.addEventListener('DOMContentLoaded', () => {

    // ==================================================
    // ELEMENTOS E CONFIGURAÇÕES
    // ==================================================

    const api = window.painelClienteFetch;
    const pagamentosApi = window.pagamentosFetch;

    const modoVisualizacao =
        new URLSearchParams(window.location.search).get('visualizar') === '1';

    const elementos = {
        nomeHeader: document.getElementById('nomeClienteHeader'),

        btnMenuMobile: document.getElementById('btnMenuMobile'),

        btnNotificacoes: document.getElementById('btnNotificacoes'),
        indicadorNotificacoes: document.getElementById('indicadorNotificacoes'),
        painelNotificacoes: document.getElementById('painelNotificacoes'),
        totalNotificacoes: document.getElementById('totalNotificacoes'),
        btnMarcarTodasLidas: document.getElementById('btnMarcarTodasLidas'),
        listaNotificacoes: document.getElementById('listaNotificacoes'),

        filtroStatus: document.getElementById('filtroStatus'),
        filtroMetodo: document.getElementById('filtroMetodo'),

        listaPagamentos: document.getElementById('listaPagamentos'),

        totalPago: document.getElementById('totalPago'),
        totalPendente: document.getElementById('totalPendente'),
        quantidadePagamentos: document.getElementById('quantidadePagamentos'),

        mensagemFeedback: document.getElementById('mensagemFeedback')
    };

    // ==================================================
    // VERIFICAR DEPENDÊNCIAS
    // ==================================================

    if (!api || !pagamentosApi) {
        console.error('As dependências da página de pagamentos não foram carregadas.');
        return;
    }

    // ==================================================
    // FEEDBACK
    // ==================================================

    function mostrarFeedback(mensagem, tipo = 'info') {

        if (!elementos.mensagemFeedback) return;

        elementos.mensagemFeedback.textContent = mensagem;
        elementos.mensagemFeedback.className =
            `mensagem-feedback ativo ${tipo}`;

        elementos.mensagemFeedback.hidden = false;
    }

    function ocultarFeedback() {

        if (!elementos.mensagemFeedback) return;

        elementos.mensagemFeedback.textContent = '';
        elementos.mensagemFeedback.className = 'mensagem-feedback';
        elementos.mensagemFeedback.hidden = true;
    }

    // ==================================================
    // SESSÃO E PERFIL
    // ==================================================

    async function carregarPerfil() {

        if (modoVisualizacao) {
            if (elementos.nomeHeader) {
                elementos.nomeHeader.textContent = 'Cliente de demonstração';
            }

            return;
        }

        try {

            const resposta = await api.buscarPerfilCliente();

            const usuario =
                resposta.usuario ||
                resposta.perfil ||
                resposta;

            const nome = usuario.nome || 'Cliente';

            if (elementos.nomeHeader) {
                elementos.nomeHeader.textContent = nome;
            }

        } catch (erro) {

            console.error('Erro ao carregar perfil:', erro.message);

            if (
                erro.message.toLowerCase().includes('sessão') ||
                erro.message.toLowerCase().includes('login')
            ) {
                encerrarSessao();
                return;
            }

        }
    }

    // ==================================================
    // NOTIFICAÇÕES
    // ==================================================

    function obterListaNotificacoes(resposta) {

        if (Array.isArray(resposta)) {
            return resposta;
        }

        return resposta?.notificacoes || [];
    }

    function formatarData(data) {

        if (!data) return '';

        const dataConvertida = new Date(data);

        if (Number.isNaN(dataConvertida.getTime())) {
            return '';
        }

        return dataConvertida.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function renderizarNotificacoes(notificacoes) {

        if (!elementos.listaNotificacoes) return;

        elementos.listaNotificacoes.innerHTML = '';

        if (notificacoes.length === 0) {

            elementos.listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <i class="fas fa-bell-slash"></i>
                    <p>Você não possui notificações.</p>
                </div>
            `;

            return;
        }

        notificacoes.forEach(notificacao => {

            const item = document.createElement('div');

            item.className = 'notificacao-item';

            if (!notificacao.lida_em) {
                item.classList.add('nao-lida');
            }

            const conteudo = document.createElement('div');
            conteudo.className = 'notificacao-conteudo';

            const titulo = document.createElement('strong');
            titulo.textContent = notificacao.titulo || 'Notificação';

            const mensagem = document.createElement('p');
            mensagem.textContent = notificacao.mensagem || '';

            const data = document.createElement('small');
            data.textContent = formatarData(notificacao.criada_em);

            conteudo.append(titulo, mensagem, data);

            const acoes = document.createElement('div');
            acoes.className = 'notificacao-acoes';

            if (!notificacao.lida_em) {

                const btnLida = document.createElement('button');

                btnLida.type = 'button';
                btnLida.title = 'Marcar como lida';
                btnLida.innerHTML = '<i class="fas fa-check"></i>';

                btnLida.addEventListener('click', async () => {
                    await marcarComoLida(notificacao.id);
                });

                acoes.appendChild(btnLida);
            }

            const btnExcluir = document.createElement('button');

            btnExcluir.type = 'button';
            btnExcluir.title = 'Excluir notificação';
            btnExcluir.innerHTML = '<i class="fas fa-trash"></i>';

            btnExcluir.addEventListener('click', async () => {
                await excluirNotificacao(notificacao.id);
            });

            acoes.appendChild(btnExcluir);

            item.append(conteudo, acoes);

            elementos.listaNotificacoes.appendChild(item);
        });
    }

    async function carregarNotificacoes() {

        if (modoVisualizacao) {
            renderizarNotificacoes([]);
            atualizarIndicadorNotificacoes(0);
            return;
        }

        try {

            const resposta = await api.buscarNotificacoesCliente();

            const notificacoes = obterListaNotificacoes(resposta);

            renderizarNotificacoes(notificacoes);

            const naoLidas = notificacoes.filter(
                notificacao => !notificacao.lida_em
            ).length;

            atualizarIndicadorNotificacoes(naoLidas);

        } catch (erro) {

            console.error('Erro ao carregar notificações:', erro.message);

        }
    }

    function atualizarIndicadorNotificacoes(quantidade) {

        if (elementos.totalNotificacoes) {
            elementos.totalNotificacoes.textContent = quantidade;
        }

        if (elementos.indicadorNotificacoes) {

            elementos.indicadorNotificacoes.hidden = quantidade === 0;

            elementos.indicadorNotificacoes.textContent =
                quantidade > 99 ? '99+' : quantidade;
        }
    }

    async function marcarComoLida(id) {

        if (modoVisualizacao) return;

        try {

            await api.marcarNotificacaoComoLida(id);

            await carregarNotificacoes();

        } catch (erro) {

            mostrarFeedback(erro.message, 'erro');

        }
    }

    async function excluirNotificacao(id) {

        if (modoVisualizacao) return;

        try {

            await api.excluirNotificacao(id);

            await carregarNotificacoes();

            mostrarFeedback('Notificação excluída.', 'sucesso');

        } catch (erro) {

            mostrarFeedback(erro.message, 'erro');

        }
    }

    async function marcarTodasComoLidas() {

        if (modoVisualizacao) return;

        try {

            await api.marcarTodasNotificacoesComoLidas();

            await carregarNotificacoes();

        } catch (erro) {

            mostrarFeedback(erro.message, 'erro');

        }
    }

    // ==================================================
    // PAINEL DE NOTIFICAÇÕES
    // ==================================================

    function alternarPainelNotificacoes() {

        if (!elementos.painelNotificacoes) return;

        const estaAberto =
            !elementos.painelNotificacoes.hidden;

        elementos.painelNotificacoes.hidden = estaAberto;

        elementos.painelNotificacoes.classList.toggle(
            'ativo',
            !estaAberto
        );
    }

    function fecharPainelNotificacoes() {

        if (!elementos.painelNotificacoes) return;

        elementos.painelNotificacoes.hidden = true;

        elementos.painelNotificacoes.classList.remove('ativo');
    }

    elementos.btnNotificacoes?.addEventListener('click', evento => {
        evento.stopPropagation();
        alternarPainelNotificacoes();
    });

    elementos.painelNotificacoes?.addEventListener('click', evento => {
        evento.stopPropagation();
    });

    document.addEventListener('click', evento => {

        if (
            !elementos.painelNotificacoes?.contains(evento.target) &&
            !elementos.btnNotificacoes?.contains(evento.target)
        ) {
            fecharPainelNotificacoes();
        }

    });

    document.addEventListener('keydown', evento => {

        if (evento.key === 'Escape') {
            fecharPainelNotificacoes();
        }

    });

    elementos.btnMarcarTodasLidas?.addEventListener(
        'click',
        marcarTodasComoLidas
    );

    // ==================================================
    // MENU MOBILE
    // ==================================================

    elementos.btnMenuMobile?.addEventListener('click', () => {

        const sidebar = document.querySelector('.sidebar');

        if (!sidebar) return;

        sidebar.classList.toggle('aberto');

    });

    document.addEventListener('click', evento => {

        const sidebar = document.querySelector('.sidebar');

        if (!sidebar || !sidebar.classList.contains('aberto')) {
            return;
        }

        if (
            !sidebar.contains(evento.target) &&
            !elementos.btnMenuMobile?.contains(evento.target)
        ) {
            sidebar.classList.remove('aberto');
        }

    });

    // ==================================================
    // HISTÓRICO DE PAGAMENTOS
    // ==================================================

    function exibirHistoricoIndisponivel() {

        if (!elementos.listaPagamentos) return;

        elementos.listaPagamentos.innerHTML = `
            <div class="pagamentos-vazio">
                <i class="fas fa-receipt"></i>
                <h3>Histórico indisponível</h3>
                <p>
                    Assim que a consulta de pagamentos estiver disponível,
                    suas transações aparecerão aqui.
                </p>
            </div>
        `;

        if (elementos.totalPago) {
            elementos.totalPago.textContent = '—';
        }

        if (elementos.totalPendente) {
            elementos.totalPendente.textContent = '—';
        }

        if (elementos.quantidadePagamentos) {
            elementos.quantidadePagamentos.textContent = '—';
        }
    }

    function aplicarFiltros() {

        const statusSelecionado =
            elementos.filtroStatus?.value || 'todos';

        const metodoSelecionado =
            elementos.filtroMetodo?.value || 'todos';

        const pagamentos = elementos.listaPagamentos?.querySelectorAll(
            '[data-status][data-metodo]'
        );

        if (!pagamentos) return;

        pagamentos.forEach(pagamento => {

            const correspondeStatus =
                statusSelecionado === 'todos' ||
                pagamento.dataset.status === statusSelecionado;

            const correspondeMetodo =
                metodoSelecionado === 'todos' ||
                pagamento.dataset.metodo === metodoSelecionado;

            pagamento.hidden =
                !(correspondeStatus && correspondeMetodo);

        });
    }

    elementos.filtroStatus?.addEventListener(
        'change',
        aplicarFiltros
    );

    elementos.filtroMetodo?.addEventListener(
        'change',
        aplicarFiltros
    );

    // ==================================================
    // ENCERRAR SESSÃO
    // ==================================================

    function encerrarSessao() {

        try {

            api.encerrarSessao();

        } catch (erro) {

            localStorage.removeItem('token');
            localStorage.removeItem('usuario');

            sessionStorage.removeItem('token');
            sessionStorage.removeItem('usuario');

        }

        window.location.href = 'login.html';
    }

    document.querySelectorAll('.btn-sair').forEach(botao => {

        botao.addEventListener('click', evento => {
            evento.preventDefault();
            encerrarSessao();
        });

    });

    // ==================================================
    // INICIALIZAÇÃO
    // ==================================================

    async function inicializar() {

        exibirHistoricoIndisponivel();

        await carregarPerfil();

        await carregarNotificacoes();

    }

    inicializar();

});
