
document.addEventListener('DOMContentLoaded', () => {

    // ======================================================
    // CONFIGURAÇÕES E APIS
    // ======================================================

    const api = window.pedidosFetch;
    const painelApi = window.painelClienteFetch;

    const modoVisualizacao =
        new URLSearchParams(window.location.search)
            .get('visualizar') === '1';

    if (!api || !painelApi) {
        console.error('As APIs da página de pedidos não foram carregadas.');
        return;
    }

    // ======================================================
    // ELEMENTOS DA PÁGINA
    // ======================================================

    const nomeClienteSidebar =
        document.getElementById('nomeClienteSidebar');

    const nomeClienteHeader =
        document.getElementById('nomeClienteHeader');

    const totalPedidos =
        document.getElementById('totalPedidos');

    const pedidosAndamento =
        document.getElementById('pedidosAndamento');

    const pedidosConcluidos =
        document.getElementById('pedidosConcluidos');

    const pedidosPendentes =
        document.getElementById('pedidosPendentes');

    const quantidadePedidos =
        document.getElementById('quantidadePedidos');

    const listaPedidos =
        document.getElementById('listaPedidos');

    const filtros =
        document.querySelectorAll('.filtro-pedido');

    const btnMenuMobile =
        document.getElementById('btnMenuMobile');

    const sidebar =
        document.querySelector('.sidebar');

    const btnSair =
        document.querySelector('.btn-sair');

    // Notificações
    const btnNotificacoes =
        document.getElementById('btnNotificacoes');

    const indicadorNotificacoes =
        document.getElementById('indicadorNotificacoes');

    const painelNotificacoes =
        document.getElementById('painelNotificacoes');

    const totalNotificacoes =
        document.getElementById('totalNotificacoes');

    const btnMarcarTodasLidas =
        document.getElementById('btnMarcarTodasLidas');

    const listaNotificacoes =
        document.getElementById('listaNotificacoes');

    // ======================================================
    // ESTADO DA PÁGINA
    // ======================================================

    let pedidos = [];
    let filtroAtual = 'todos';

    // ======================================================
    // DADOS FICTÍCIOS PARA VISUALIZAÇÃO
    // ======================================================

    let pedidosDemo = [
        {
            id: 101,
            status: 'pendente',
            servico_titulo: 'Instalação de chuveiro',
            colaborador_nome: 'Carlos Oliveira',
            valor_total: 150,
            data_agendada: '2026-12-15T10:00:00'
        },
        {
            id: 102,
            status: 'aceito',
            servico_titulo: 'Manutenção elétrica',
            colaborador_nome: 'Marcos Santos',
            valor_total: 220,
            data_agendada: '2026-12-16T14:00:00'
        },
        {
            id: 103,
            status: 'em_andamento',
            servico_titulo: 'Reparo hidráulico',
            colaborador_nome: 'João Pereira',
            valor_total: 180,
            data_agendada: '2026-12-11T09:00:00'
        },
        {
            id: 104,
            status: 'concluido',
            servico_titulo: 'Pintura de quarto',
            colaborador_nome: 'Roberto Lima',
            valor_total: 450,
            data_agendada: '2026-12-05T08:00:00'
        },
        {
            id: 105,
            status: 'cancelado',
            servico_titulo: 'Montagem de móveis',
            colaborador_nome: 'Pedro Costa',
            valor_total: 120,
            data_agendada: '2026-12-02T13:00:00'
        }
    ];

    let notificacoesDemo = [
        {
            id: 1,
            titulo: 'Pedido recebido',
            mensagem: 'Seu pedido de instalação de chuveiro foi recebido.',
            criada_em: '2026-12-11T10:30:00',
            lida_em: null
        },
        {
            id: 2,
            titulo: 'Pedido aceito',
            mensagem: 'Marcos Santos aceitou seu pedido de manutenção elétrica.',
            criada_em: '2026-12-10T15:20:00',
            lida_em: null
        },
        {
            id: 3,
            titulo: 'Serviço concluído',
            mensagem: 'Seu serviço de pintura foi concluído.',
            criada_em: '2026-12-05T12:00:00',
            lida_em: '2026-12-05T12:30:00'
        }
    ];

    // ======================================================
    // FUNÇÕES AUXILIARES
    // ======================================================

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => {
            const entidades = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };

            return entidades[caractere];
        });
    }

    function obterDados(resultado, propriedade) {
        if (Array.isArray(resultado)) {
            return resultado;
        }

        if (Array.isArray(resultado?.[propriedade])) {
            return resultado[propriedade];
        }

        if (Array.isArray(resultado?.dados)) {
            return resultado.dados;
        }

        return [];
    }

    function formatarMoeda(valor) {
        const numero = Number(valor);

        if (!Number.isFinite(numero)) {
            return 'A combinar';
        }

        return numero.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    function formatarDataHora(data) {
        if (!data) {
            return 'Não informada';
        }

        const dataFormatada = new Date(data);

        if (Number.isNaN(dataFormatada.getTime())) {
            return 'Data indisponível';
        }

        return dataFormatada.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function formatarData(data) {
        if (!data) {
            return 'Data não informada';
        }

        const dataFormatada = new Date(data);

        if (Number.isNaN(dataFormatada.getTime())) {
            return 'Data indisponível';
        }

        return dataFormatada.toLocaleDateString('pt-BR');
    }

    function obterTituloServico(pedido) {
        return (
            pedido.servico_titulo ||
            pedido.titulo_servico ||
            pedido.servico?.titulo ||
            pedido.titulo ||
            'Serviço não informado'
        );
    }

    function obterNomeColaborador(pedido) {
        return (
            pedido.colaborador_nome ||
            pedido.nome_colaborador ||
            pedido.colaborador?.nome ||
            'Profissional não informado'
        );
    }

    function obterDataPedido(pedido) {
        return pedido.data_agendada || pedido.criado_em;
    }

    function obterTextoStatus(status) {
        const statusMapeados = {
            pendente: 'Pendente',
            aceito: 'Aceito',
            em_andamento: 'Em andamento',
            concluido: 'Concluído',
            cancelado: 'Cancelado',
            recusado: 'Recusado'
        };

        return statusMapeados[status] || 'Indefinido';
    }

    // ======================================================
    // PERFIL DO CLIENTE
    // ======================================================

    async function carregarPerfil() {

        if (modoVisualizacao) {
            if (nomeClienteSidebar) {
                nomeClienteSidebar.textContent = 'Guilherme Almeida';
            }

            if (nomeClienteHeader) {
                nomeClienteHeader.textContent = 'Guilherme Almeida';
            }

            return;
        }

        try {
            const resultado = await painelApi.buscarPerfilCliente();

            const usuario =
                resultado?.usuario ||
                resultado?.dados ||
                resultado;

            const nome = usuario?.nome || 'Cliente';

            if (nomeClienteSidebar) {
                nomeClienteSidebar.textContent = nome;
            }

            if (nomeClienteHeader) {
                nomeClienteHeader.textContent = nome;
            }

        } catch (erro) {
            console.error('Erro ao carregar perfil:', erro);
        }
    }

    // ======================================================
    // INDICADORES DOS PEDIDOS
    // ======================================================

    function atualizarResumo() {

        const total = pedidos.length;

        const andamento = pedidos.filter(
            pedido => pedido.status === 'em_andamento'
        ).length;

        const concluidos = pedidos.filter(
            pedido => pedido.status === 'concluido'
        ).length;

        const pendentes = pedidos.filter(
            pedido => pedido.status === 'pendente'
        ).length;

        if (totalPedidos) {
            totalPedidos.textContent = total;
        }

        if (pedidosAndamento) {
            pedidosAndamento.textContent = andamento;
        }

        if (pedidosConcluidos) {
            pedidosConcluidos.textContent = concluidos;
        }

        if (pedidosPendentes) {
            pedidosPendentes.textContent = pendentes;
        }
    }

    // ======================================================
    // ESTADOS DA LISTAGEM
    // ======================================================

    function mostrarCarregamento() {
        if (!listaPedidos) {
            return;
        }

        listaPedidos.innerHTML = `
            <div class="pedidos-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Carregando seus pedidos...</p>
            </div>
        `;
    }

    function mostrarErro(mensagem) {
        if (!listaPedidos) {
            return;
        }

        listaPedidos.innerHTML = `
            <div class="pedidos-erro">
                <i class="fa-solid fa-circle-exclamation"></i>
                <h3>Não foi possível carregar os pedidos</h3>
                <p>${escaparHTML(mensagem)}</p>
                <button type="button" id="btnTentarNovamente">
                    Tentar novamente
                </button>
            </div>
        `;

        document
            .getElementById('btnTentarNovamente')
            ?.addEventListener('click', carregarPedidos);
    }

    function mostrarListaVazia() {
        if (!listaPedidos) {
            return;
        }

        listaPedidos.innerHTML = `
            <div class="pedidos-vazio">
                <i class="fa-regular fa-folder-open"></i>
                <h3>Nenhum pedido encontrado</h3>
                <p>Quando você solicitar um serviço, ele aparecerá aqui.</p>
                <a href="servicos.html" class="btn-novo-pedido">
                    Encontrar profissionais
                </a>
            </div>
        `;
    }

    // ======================================================
    // CRIAR CARD DE PEDIDO
    // ======================================================

    function criarCardPedido(pedido) {

        const status = pedido.status || 'pendente';

        const titulo = escaparHTML(
            obterTituloServico(pedido)
        );

        const colaborador = escaparHTML(
            obterNomeColaborador(pedido)
        );

        const valor = formatarMoeda(pedido.valor_total);

        const data = formatarDataHora(
            obterDataPedido(pedido)
        );

        const permiteCancelar = status === 'pendente';

        return `
            <article class="pedido-item">

                <div class="pedido-item-topo">

                    <span class="pedido-item-status ${escaparHTML(status)}">
                        ${escaparHTML(obterTextoStatus(status))}
                    </span>

                    <span class="pedido-item-numero">
                        Pedido #${escaparHTML(pedido.id)}
                    </span>

                </div>

                <div class="pedido-item-conteudo">

                    <div class="pedido-item-servico">
                        <h3>${titulo}</h3>
                        <p>
                            <i class="fa-solid fa-user"></i>
                            ${colaborador}
                        </p>
                    </div>

                    <div class="pedido-item-valor">
                        <span>Valor</span>
                        <strong>${escaparHTML(valor)}</strong>
                    </div>

                </div>

                <div class="pedido-item-detalhes">

                    <span>
                        <i class="fa-regular fa-calendar"></i>
                        ${escaparHTML(data)}
                    </span>

                </div>

                ${
                    permiteCancelar
                        ? `
                            <div class="pedido-item-acoes">
                                <button
                                    type="button"
                                    class="btn-pedido-acao"
                                    data-cancelar-pedido="${escaparHTML(pedido.id)}"
                                >
                                    <i class="fa-solid fa-xmark"></i>
                                    Cancelar pedido
                                </button>
                            </div>
                        `
                        : ''
                }

            </article>
        `;
    }

    // ======================================================
    // RENDERIZAR PEDIDOS
    // ======================================================

    function renderizarPedidos(lista) {

        if (!listaPedidos) {
            return;
        }

        if (!lista.length) {
            mostrarListaVazia();
            return;
        }

        listaPedidos.innerHTML = lista
            .map(criarCardPedido)
            .join('');

        controlarBotoesCancelar();
    }

    // ======================================================
    // FILTROS
    // ======================================================

    function aplicarFiltro() {

        let pedidosFiltrados = [...pedidos];

        if (filtroAtual !== 'todos') {
            pedidosFiltrados = pedidosFiltrados.filter(
                pedido => pedido.status === filtroAtual
            );
        }

        if (quantidadePedidos) {
            quantidadePedidos.textContent =
                `${pedidosFiltrados.length} pedido(s)`;
        }

        renderizarPedidos(pedidosFiltrados);
    }

    function controlarFiltros() {

        filtros.forEach(filtro => {

            filtro.addEventListener('click', () => {

                filtroAtual = filtro.dataset.filtro || 'todos';

                filtros.forEach(item => {
                    item.classList.remove('active');
                    item.setAttribute('aria-pressed', 'false');
                });

                filtro.classList.add('active');
                filtro.setAttribute('aria-pressed', 'true');

                aplicarFiltro();
            });

        });
    }

    // ======================================================
    // CARREGAR PEDIDOS
    // ======================================================

    async function carregarPedidos() {

        mostrarCarregamento();

        try {

            if (modoVisualizacao) {
                pedidos = [...pedidosDemo];

            } else {
                const resultado = await api.buscarPedidos();

                pedidos = obterDados(resultado, 'pedidos');
            }

            atualizarResumo();
            aplicarFiltro();

        } catch (erro) {

            console.error('Erro ao carregar pedidos:', erro);

            mostrarErro(
                erro.message || 'Ocorreu um erro ao buscar seus pedidos.'
            );
        }
    }

    // ======================================================
    // CANCELAR PEDIDOS
    // ======================================================

    async function cancelarPedido(id, botao) {

        const confirmar = window.confirm(
            'Tem certeza de que deseja cancelar este pedido?'
        );

        if (!confirmar) {
            return;
        }

        if (modoVisualizacao) {

            const pedido = pedidosDemo.find(
                item => Number(item.id) === Number(id)
            );

            if (pedido) {
                pedido.status = 'cancelado';
            }

            pedidos = [...pedidosDemo];

            atualizarResumo();
            aplicarFiltro();

            window.alert('Cancelamento simulado com sucesso.');

            return;
        }

        try {

            if (botao) {
                botao.disabled = true;
                botao.innerHTML = `
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    Cancelando...
                `;
            }

            await api.cancelarPedido(id);

            window.alert('Pedido cancelado com sucesso.');

            await carregarPedidos();

        } catch (erro) {

            console.error('Erro ao cancelar pedido:', erro);

            window.alert(
                erro.message || 'Não foi possível cancelar o pedido.'
            );

            if (botao) {
                botao.disabled = false;
                botao.innerHTML = `
                    <i class="fa-solid fa-xmark"></i>
                    Cancelar pedido
                `;
            }
        }
    }

    function controlarBotoesCancelar() {

        const botoes = document.querySelectorAll(
            '[data-cancelar-pedido]'
        );

        botoes.forEach(botao => {

            botao.addEventListener('click', () => {

                const id = botao.dataset.cancelarPedido;

                cancelarPedido(id, botao);
            });

        });
    }

    function controlarAcoesPedidos() {
        // Os botões de cancelamento são configurados
        // após cada renderização da lista.
    }

    // ======================================================
    // INDICADOR DE NOTIFICAÇÕES
    // ======================================================

    function atualizarIndicadorNotificacoes(quantidade) {

        const total = Number(quantidade) || 0;

        if (indicadorNotificacoes) {
            indicadorNotificacoes.textContent = total;
            indicadorNotificacoes.style.display =
                total > 0 ? 'flex' : 'none';
        }

        if (totalNotificacoes) {
            totalNotificacoes.textContent =
                `${total} não lidas`;
        }
    }

    // ======================================================
    // CRIAR NOTIFICAÇÃO
    // ======================================================

    function criarNotificacao(notificacao) {

        const titulo = escaparHTML(
            notificacao.titulo || 'Notificação'
        );

        const mensagem = escaparHTML(
            notificacao.mensagem || ''
        );

        const data = formatarData(
            notificacao.criada_em || notificacao.criado_em
        );

        const lida = Boolean(notificacao.lida_em);

        return `
            <div class="notificacao-item ${lida ? 'lida' : 'nao-lida'}">

                <div class="notificacao-conteudo">

                    <strong>${titulo}</strong>

                    <p>${mensagem}</p>

                    <small>${escaparHTML(data)}</small>

                </div>

                <div class="notificacao-acoes">

                    ${
                        !lida
                            ? `
                                <button
                                    type="button"
                                    data-acao-notificacao="ler"
                                    data-id-notificacao="${escaparHTML(notificacao.id)}"
                                    title="Marcar como lida"
                                >
                                    <i class="fa-solid fa-check"></i>
                                </button>
                            `
                            : ''
                    }

                    <button
                        type="button"
                        data-acao-notificacao="excluir"
                        data-id-notificacao="${escaparHTML(notificacao.id)}"
                        title="Excluir notificação"
                    >
                        <i class="fa-solid fa-trash"></i>
                    </button>

                </div>

            </div>
        `;
    }

    // ======================================================
    // CARREGAR NOTIFICAÇÕES
    // ======================================================

    async function carregarNotificacoes() {

        if (!listaNotificacoes) {
            return;
        }

        try {

            let notificacoes;
            let quantidade;

            if (modoVisualizacao) {

                notificacoes = notificacoesDemo;

                quantidade = notificacoes.filter(
                    notificacao => !notificacao.lida_em
                ).length;

            } else {

                const [resultado, naoLidas] = await Promise.all([
                    painelApi.buscarNotificacoesCliente(),
                    painelApi.contarNotificacoesNaoLidas()
                ]);

                notificacoes = obterDados(
                    resultado,
                    'notificacoes'
                );

                quantidade = Array.isArray(naoLidas)
                    ? naoLidas.length
                    : Number(
                        naoLidas?.total ??
                        naoLidas?.quantidade ??
                        naoLidas?.naoLidas ??
                        0
                    );
            }

            atualizarIndicadorNotificacoes(quantidade);

            if (!notificacoes.length) {

                listaNotificacoes.innerHTML = `
                    <div class="notificacoes-vazio">
                        <i class="fa-regular fa-bell-slash"></i>
                        <p>Você não possui notificações.</p>
                    </div>
                `;

                return;
            }

            listaNotificacoes.innerHTML = notificacoes
                .map(criarNotificacao)
                .join('');

        } catch (erro) {

            console.error('Erro ao carregar notificações:', erro);

            listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <p>Não foi possível carregar as notificações.</p>
                </div>
            `;
        }
    }

    // ======================================================
    // PAINEL DE NOTIFICAÇÕES
    // ======================================================

    function controlarPainelNotificacoes() {

        if (!btnNotificacoes || !painelNotificacoes) {
            return;
        }

        btnNotificacoes.addEventListener('click', () => {

            const aberto =
                painelNotificacoes.classList.toggle('aberto');

            btnNotificacoes.setAttribute(
                'aria-expanded',
                String(aberto)
            );

            if (aberto) {
                carregarNotificacoes();
            }
        });

        document.addEventListener('click', evento => {

            if (
                !painelNotificacoes.contains(evento.target) &&
                !btnNotificacoes.contains(evento.target)
            ) {
                painelNotificacoes.classList.remove('aberto');

                btnNotificacoes.setAttribute(
                    'aria-expanded',
                    'false'
                );
            }
        });
    }

    // ======================================================
    // AÇÕES INDIVIDUAIS DAS NOTIFICAÇÕES
    // ======================================================

    function controlarAcoesNotificacoes() {

        if (!listaNotificacoes) {
            return;
        }

        listaNotificacoes.addEventListener('click', async evento => {

            const botao = evento.target.closest(
                '[data-acao-notificacao]'
            );

            if (!botao) {
                return;
            }

            const acao = botao.dataset.acaoNotificacao;

            const id = Number(
                botao.dataset.idNotificacao
            );

            if (!Number.isInteger(id) || id <= 0) {
                return;
            }

            if (modoVisualizacao) {

                const notificacao = notificacoesDemo.find(
                    item => Number(item.id) === id
                );

                if (!notificacao) {
                    return;
                }

                if (acao === 'ler') {

                    notificacao.lida_em =
                        new Date().toISOString();

                } else if (acao === 'excluir') {

                    notificacoesDemo = notificacoesDemo.filter(
                        item => Number(item.id) !== id
                    );
                }

                await carregarNotificacoes();

                return;
            }

            botao.disabled = true;

            try {

                if (acao === 'ler') {

                    await painelApi.marcarNotificacaoComoLida(id);

                } else if (acao === 'excluir') {

                    await painelApi.excluirNotificacao(id);
                }

                await carregarNotificacoes();

            } catch (erro) {

                console.error(
                    'Erro ao executar ação na notificação:',
                    erro
                );

                window.alert(
                    erro.message || 'Não foi possível executar a ação.'
                );

                botao.disabled = false;
            }
        });
    }

    // ======================================================
    // MARCAR TODAS AS NOTIFICAÇÕES COMO LIDAS
    // ======================================================

    function marcarTodasLidas() {

        if (!btnMarcarTodasLidas) {
            return;
        }

        btnMarcarTodasLidas.addEventListener(
            'click',
            async () => {

                btnMarcarTodasLidas.disabled = true;

                try {

                    if (modoVisualizacao) {

                        notificacoesDemo.forEach(notificacao => {
                            notificacao.lida_em =
                                new Date().toISOString();
                        });

                    } else {

                        await painelApi
                            .marcarTodasNotificacoesComoLidas();
                    }

                    await carregarNotificacoes();

                } catch (erro) {

                    console.error(
                        'Erro ao marcar notificações:',
                        erro
                    );

                    window.alert(
                        erro.message ||
                        'Não foi possível marcar as notificações.'
                    );

                } finally {

                    btnMarcarTodasLidas.disabled = false;
                }
            }
        );
    }

    // ======================================================
    // MENU MOBILE
    // ======================================================

    function controlarMenuMobile() {

        if (!btnMenuMobile || !sidebar) {
            return;
        }

        btnMenuMobile.addEventListener('click', () => {
            sidebar.classList.toggle('aberto');
        });

        document.addEventListener('click', evento => {

            if (
                sidebar.classList.contains('aberto') &&
                !sidebar.contains(evento.target) &&
                !btnMenuMobile.contains(evento.target)
            ) {
                sidebar.classList.remove('aberto');
            }
        });
    }

    // ======================================================
    // ENCERRAR SESSÃO
    // ======================================================

    function controlarLogout() {

        if (!btnSair) {
            return;
        }

        btnSair.addEventListener('click', evento => {

            evento.preventDefault();

            if (modoVisualizacao) {
                window.location.href = 'login.html';
                return;
            }

            painelApi.encerrarSessao();

            window.location.href = 'login.html';
        });
    }

    // ======================================================
    // INICIALIZAÇÃO
    // ======================================================

    async function iniciarPagina() {

        controlarFiltros();
        controlarAcoesPedidos();
        controlarMenuMobile();
        controlarLogout();

        controlarPainelNotificacoes();
        controlarAcoesNotificacoes();
        marcarTodasLidas();

        // Modo de visualização:
        // não exige autenticação e não acessa o backend.

        if (modoVisualizacao) {

            await Promise.all([
                carregarPerfil(),
                carregarPedidos(),
                carregarNotificacoes()
            ]);

            return;
        }

        // Modo normal:
        // exige sessão válida de cliente.

        try {

            const sessao = painelApi.obterSessao();

            if (!sessao) {
                window.location.href = 'login.html';
                return;
            }

        } catch (erro) {

            window.location.href = 'login.html';
            return;
        }

        await Promise.all([
            carregarPerfil(),
            carregarPedidos(),
            carregarNotificacoes()
        ]);
    }

    iniciarPagina();

});
