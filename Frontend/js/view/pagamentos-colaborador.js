
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const api = window.painelColaboradorFetch;
    const visualizar = new URLSearchParams(location.search).get('visualizar') === '1';
    const $ = id => document.getElementById(id);

    const elementos = {
        sidebar: $('sidebar'),
        overlay: $('sidebarOverlay'),
        btnMenu: $('btnMenuMobile'),
        btnFechar: $('btnFecharSidebar'),
        btnSair: $('btnSair'),
        btnNotificacoes: $('btnNotificacoes'),
        painelNotificacoes: $('painelNotificacoes'),
        indicadorNotificacoes: $('indicadorNotificacoes'),
        totalNotificacoes: $('totalNotificacoes'),
        btnMarcarTodas: $('btnMarcarTodasLidas'),
        listaNotificacoes: $('listaNotificacoes'),
        nomeSidebar: $('nomeColaboradorSidebar'),
        nomeHeader: $('nomeColaboradorHeader'),
        totalRecebido: $('totalRecebido'),
        totalPendente: $('totalPendente'),
        totalComissoes: $('totalComissoes'),
        totalDestinado: $('totalDestinado'),
        dataAtualizacao: $('dataAtualizacao'),
        indicadorGateway: $('indicadorGateway'),
        statusGateway: $('statusContaGateway'),
        btnGateway: $('btnConectarMercadoPago'),
        filtroStatus: $('filtroStatus'),
        filtroPeriodo: $('filtroPeriodo'),
        listaPagamentos: $('listaPagamentos'),
        mensagem: $('mensagemFinanceiro')
    };

    let pagamentos = [];
    let notificacoes = [];
    let contaConectada = false;

    const demonstracao = {
        pagamentos: [
            {
                id: 1,
                servico: 'Instalação de chuveiro',
                data: '2026-12-12',
                valor: 180,
                comissao: 27,
                destinado: 153,
                status: 'pago',
                repasse: 'concluido'
            },
            {
                id: 2,
                servico: 'Manutenção elétrica',
                data: '2026-12-10',
                valor: 250,
                comissao: 37.50,
                destinado: 212.50,
                status: 'pago',
                repasse: 'aguardando_liberacao'
            },
            {
                id: 3,
                servico: 'Reparo hidráulico',
                data: '2026-12-08',
                valor: 120,
                comissao: 18,
                destinado: 102,
                status: 'pendente',
                repasse: 'nao_iniciado'
            },
            {
                id: 4,
                servico: 'Instalação de torneira',
                data: '2026-12-05',
                valor: 90,
                comissao: 13.50,
                destinado: 76.50,
                status: 'falhou',
                repasse: 'nao_iniciado'
            }
        ],
        notificacoes: [
            {
                id: 1,
                titulo: 'Pagamento aprovado',
                mensagem: 'Seu pagamento de R$ 180,00 foi aprovado.',
                lida: false,
                criada_em: '2026-12-12'
            },
            {
                id: 2,
                titulo: 'Repasse em processamento',
                mensagem: 'Um repasse está aguardando liberação.',
                lida: true,
                criada_em: '2026-12-10'
            }
        ]
    };

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caractere]);
    }

    function formatarMoeda(valor) {
        return Number(valor || 0).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    function formatarData(data) {
        if (!data) return '—';

        const partes = String(data).match(/^(\d{4})-(\d{2})-(\d{2})/);

        if (partes) {
            return `${partes[3]}/${partes[2]}/${partes[1]}`;
        }

        const convertida = new Date(data);

        return Number.isNaN(convertida.getTime())
            ? '—'
            : convertida.toLocaleDateString('pt-BR');
    }

    function exibirMensagem(mensagem) {
        if (elementos.mensagem) {
            elementos.mensagem.textContent = mensagem;
        }
    }

    function obterLista(resposta, chave) {
        if (Array.isArray(resposta)) return resposta;
        if (Array.isArray(resposta?.[chave])) return resposta[chave];
        if (Array.isArray(resposta?.dados?.[chave])) return resposta.dados[chave];
        return [];
    }

    function obterUsuario(resposta) {
        return resposta?.colaborador ||
            resposta?.usuario ||
            resposta?.perfil ||
            resposta?.dados?.colaborador ||
            resposta?.dados?.usuario ||
            resposta?.dados ||
            resposta;
    }

    // SIDEBAR — MESMAS CLASSES DO PAINEL
    function abrirSidebar() {
        elementos.sidebar?.classList.add('aberto');
        elementos.overlay?.classList.add('ativo');
        document.body.classList.add('sidebar-aberta');
        elementos.btnMenu?.setAttribute('aria-expanded', 'true');
    }

    function fecharSidebar() {
        elementos.sidebar?.classList.remove('aberto');
        elementos.overlay?.classList.remove('ativo');
        document.body.classList.remove('sidebar-aberta');
        elementos.btnMenu?.setAttribute('aria-expanded', 'false');
    }

    function configurarSidebar() {
        elementos.btnMenu?.addEventListener('click', () => {
            elementos.sidebar?.classList.contains('aberto')
                ? fecharSidebar()
                : abrirSidebar();
        });

        elementos.btnFechar?.addEventListener('click', fecharSidebar);
        elementos.overlay?.addEventListener('click', fecharSidebar);

        window.addEventListener('resize', () => {
            if (window.innerWidth > 991) fecharSidebar();
        });
    }

    // NOTIFICAÇÕES
    function notificacaoEstaLida(item) {
        return item.lida === true ||
            item.lida === 1 ||
            item.lida === '1' ||
            item.lido === true ||
            item.lido === 1 ||
            Boolean(item.lida_em);
    }

    function atualizarContadorNotificacoes() {
        const total = notificacoes.filter(item => !notificacaoEstaLida(item)).length;

        if (elementos.totalNotificacoes) {
            elementos.totalNotificacoes.textContent =
                `${total} não lida${total !== 1 ? 's' : ''}`;
        }

        if (elementos.indicadorNotificacoes) {
            elementos.indicadorNotificacoes.hidden = total === 0;
        }

        if (elementos.btnMarcarTodas) {
            elementos.btnMarcarTodas.disabled = total === 0;
        }
    }

    function renderizarNotificacoes() {
        if (!elementos.listaNotificacoes) return;

        if (!notificacoes.length) {
            elementos.listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <i class="fa-regular fa-bell"></i>
                    <p>Nenhuma notificação por enquanto.</p>
                </div>
            `;

            atualizarContadorNotificacoes();
            return;
        }

        elementos.listaNotificacoes.innerHTML = notificacoes.map(item => {
            const id = Number(item.id);
            const lida = notificacaoEstaLida(item);
            const titulo = escaparHTML(item.titulo || item.tipo || 'Notificação');
            const mensagem = escaparHTML(
                item.mensagem || item.descricao || item.conteudo || ''
            );
            const data = formatarData(
                item.criada_em || item.criado_em || item.data_criacao
            );

            return `
                <article class="notificacao-item ${lida ? 'lida' : 'nao-lida'}" data-id="${id}">
                    <div class="notificacao-conteudo">
                        <strong>${titulo}</strong>
                        <p>${mensagem}</p>
                        <small>${data}</small>
                    </div>

                    <div class="notificacao-acoes">
                        ${!lida ? `
                            <button type="button" class="btn-notificacao-lida"
                                data-acao="lida" data-id="${id}"
                                aria-label="Marcar como lida">
                                <i class="fa-solid fa-check"></i>
                            </button>
                        ` : ''}

                        <button type="button" class="btn-notificacao-excluir"
                            data-acao="excluir" data-id="${id}"
                            aria-label="Excluir notificação">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </article>
            `;
        }).join('');

        atualizarContadorNotificacoes();
    }

    async function buscarNotificacoes() {
        if (visualizar) {
            notificacoes = demonstracao.notificacoes.map(item => ({ ...item }));
            renderizarNotificacoes();
            return;
        }

        if (typeof api?.buscarNotificacoesColaborador !== 'function') {
            elementos.listaNotificacoes.innerHTML =
                '<p class="notificacoes-vazio">Notificações indisponíveis.</p>';
            return;
        }

        try {
            const resposta = await api.buscarNotificacoesColaborador();
            notificacoes = obterLista(resposta, 'notificacoes');
            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro ao buscar notificações:', erro);
            elementos.listaNotificacoes.innerHTML =
                '<p class="notificacoes-vazio">Não foi possível carregar as notificações.</p>';
        }
    }

    async function marcarTodasComoLidas() {
        if (!notificacoes.some(item => !notificacaoEstaLida(item))) return;

        try {
            if (!visualizar) {
                if (typeof api?.marcarTodasNotificacoesComoLidas !== 'function') {
                    throw new Error('Serviço de notificações indisponível.');
                }

                await api.marcarTodasNotificacoesComoLidas();
            }

            notificacoes = notificacoes.map(item => ({
                ...item,
                lida: true,
                lida_em: item.lida_em || new Date().toISOString()
            }));

            renderizarNotificacoes();
        } catch (erro) {
            console.error(erro);
            exibirMensagem(erro.message || 'Não foi possível atualizar as notificações.');
        }
    }

    async function acaoNotificacao(evento) {
        const botao = evento.target.closest('button[data-acao]');
        if (!botao) return;

        const id = Number(botao.dataset.id);
        const acao = botao.dataset.acao;

        if (!Number.isSafeInteger(id) || id <= 0) return;

        botao.disabled = true;

        try {
            if (visualizar) {
                if (acao === 'excluir') {
                    notificacoes = notificacoes.filter(item => Number(item.id) !== id);
                } else {
                    notificacoes = notificacoes.map(item =>
                        Number(item.id) === id
                            ? { ...item, lida: true }
                            : item
                    );
                }
            } else if (acao === 'lida') {
                await api.marcarNotificacaoComoLida(id);

                notificacoes = notificacoes.map(item =>
                    Number(item.id) === id
                        ? { ...item, lida: true }
                        : item
                );
            } else if (acao === 'excluir') {
                await api.excluirNotificacao(id);
                notificacoes = notificacoes.filter(item => Number(item.id) !== id);
            }

            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro ao executar ação da notificação:', erro);
            exibirMensagem(erro.message || 'Não foi possível atualizar a notificação.');
            botao.disabled = false;
        }
    }

    function alternarNotificacoes() {
        const painel = elementos.painelNotificacoes;
        if (!painel) return;

        const aberto = !painel.hidden;
        painel.hidden = aberto;

        elementos.btnNotificacoes?.setAttribute('aria-expanded', String(!aberto));
    }

    function configurarNotificacoes() {
        elementos.btnNotificacoes?.addEventListener('click', evento => {
            evento.stopPropagation();
            alternarNotificacoes();
        });

        elementos.painelNotificacoes?.addEventListener('click', evento => {
            evento.stopPropagation();
        });

        document.addEventListener('click', evento => {
            if (
                !evento.target.closest('.notificacoes-wrapper') &&
                elementos.painelNotificacoes &&
                !elementos.painelNotificacoes.hidden
            ) {
                elementos.painelNotificacoes.hidden = true;
                elementos.btnNotificacoes?.setAttribute('aria-expanded', 'false');
            }
        });

        elementos.btnMarcarTodas?.addEventListener('click', marcarTodasComoLidas);
        elementos.listaNotificacoes?.addEventListener('click', acaoNotificacao);
    }

    // RESUMO FINANCEIRO
    function atualizarResumo() {
        const pagos = pagamentos.filter(item => item.status === 'pago');
        const pendentes = pagamentos.filter(item => item.status === 'pendente');

        const recebido = pagos.reduce((total, item) =>
            total + Number(item.valor || 0), 0);

        const pendente = pendentes.reduce((total, item) =>
            total + Number(item.valor || 0), 0);

        const comissoes = pagos.reduce((total, item) =>
            total + Number(item.comissao || 0), 0);

        const destinado = pagos.reduce((total, item) =>
            total + Number(item.destinado || 0), 0);

        elementos.totalRecebido.textContent = formatarMoeda(recebido);
        elementos.totalPendente.textContent = formatarMoeda(pendente);
        elementos.totalComissoes.textContent = formatarMoeda(comissoes);
        elementos.totalDestinado.textContent = formatarMoeda(destinado);
    }

    function obterTextoStatus(status) {
        const nomes = {
            pendente: 'Pendente',
            pago: 'Pago',
            falhou: 'Falhou',
            estornado: 'Estornado',
            nao_iniciado: 'Não iniciado',
            aguardando_liberacao: 'Aguardando liberação',
            processando: 'Processando',
            concluido: 'Concluído',
            cancelado: 'Cancelado'
        };

        return nomes[status] || 'Não informado';
    }

    // HISTÓRICO
    function renderizarPagamentos() {
        const statusFiltro = elementos.filtroStatus.value;
        const periodo = elementos.filtroPeriodo.value;

        const limite = periodo === 'todos'
            ? null
            : new Date(Date.now() - Number(periodo) * 86400000);

        const filtrados = pagamentos.filter(item => {
            const partes = String(item.data || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
            const data = partes
                ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]))
                : new Date(item.data);

            return (statusFiltro === 'todos' || item.status === statusFiltro) &&
                (!limite || (!Number.isNaN(data.getTime()) && data >= limite));
        });

        if (!filtrados.length) {
            elementos.listaPagamentos.innerHTML = `
                <tr>
                    <td colspan="7" class="financeiro-vazio">
                        Nenhuma movimentação financeira encontrada.
                    </td>
                </tr>
            `;
            return;
        }

        elementos.listaPagamentos.innerHTML = filtrados.map(item => `
            <tr>
                <td>${escaparHTML(item.servico || item.servico_titulo || 'Serviço')}</td>
                <td>${formatarData(item.data || item.criado_em)}</td>
                <td>${formatarMoeda(item.valor)}</td>
                <td>${formatarMoeda(item.comissao)}</td>
                <td>${formatarMoeda(item.destinado)}</td>
                <td>${escaparHTML(obterTextoStatus(item.status))}</td>
                <td>${escaparHTML(obterTextoStatus(item.repasse))}</td>
            </tr>
        `).join('');
    }

    // MERCADO PAGO
    function atualizarGateway() {
        elementos.statusGateway.textContent = contaConectada
            ? 'Conta conectada'
            : 'Conta não conectada';

        elementos.indicadorGateway.classList.toggle('conectado', contaConectada);

        elementos.btnGateway.innerHTML = contaConectada
            ? '<i class="fa-solid fa-check"></i> Conta conectada'
            : '<i class="fa-solid fa-link"></i> Conectar Mercado Pago';
    }

    function configurarGateway() {
        elementos.btnGateway.addEventListener('click', () => {
            if (visualizar) {
                contaConectada = !contaConectada;
                atualizarGateway();

                exibirMensagem(contaConectada
                    ? 'Simulação: conta Mercado Pago conectada.'
                    : 'Simulação: conta Mercado Pago desconectada.');

                return;
            }

            exibirMensagem(
                'A integração de conexão OAuth do Mercado Pago ainda precisa ser vinculada a esta página.'
            );
        });
    }

    // SESSÃO
    function encerrarSessao() {
        if (visualizar) {
            location.href = 'login.html';
            return;
        }

        if (typeof api?.encerrarSessao === 'function') {
            api.encerrarSessao();
        }
    }

    // DADOS
    function carregarDemonstracao() {
        pagamentos = demonstracao.pagamentos.map(item => ({ ...item }));
        contaConectada = false;

        elementos.nomeSidebar.textContent = 'Carlos Oliveira';
        elementos.nomeHeader.textContent = 'Carlos Oliveira';
        elementos.dataAtualizacao.textContent = 'Dados demonstrativos';

        atualizarResumo();
        renderizarPagamentos();
        atualizarGateway();

        notificacoes = demonstracao.notificacoes.map(item => ({ ...item }));
        renderizarNotificacoes();
    }

    async function carregarDadosReais() {
        if (!api) {
            location.href = 'login.html';
            return;
        }

        if (typeof api.obterSessao === 'function' && !api.obterSessao()) {
            location.href = 'login.html';
            return;
        }

        try {
            if (typeof api.buscarPerfilColaborador === 'function') {
                const resposta = await api.buscarPerfilColaborador();
                const perfil = obterUsuario(resposta);
                const nome = perfil?.nome || 'Colaborador';

                elementos.nomeSidebar.textContent = nome;
                elementos.nomeHeader.textContent = nome;
            }

            await buscarNotificacoes();

            pagamentos = [];
            atualizarResumo();
            renderizarPagamentos();
            atualizarGateway();

            elementos.dataAtualizacao.textContent = 'Aguardando integração financeira';

            exibirMensagem(
                'O histórico e os valores financeiros ainda precisam ser conectados aos endpoints correspondentes do backend.'
            );
        } catch (erro) {
            console.error('Erro ao carregar dados financeiros:', erro);
            exibirMensagem('Não foi possível carregar os dados do colaborador.');
        }
    }

    function configurarEventos() {
        elementos.filtroStatus.addEventListener('change', renderizarPagamentos);
        elementos.filtroPeriodo.addEventListener('change', renderizarPagamentos);
        elementos.btnSair.addEventListener('click', encerrarSessao);
    }

    async function inicializar() {
        configurarSidebar();
        configurarNotificacoes();
        configurarGateway();
        configurarEventos();

        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                fecharSidebar();

                elementos.painelNotificacoes.hidden = true;
                elementos.btnNotificacoes.setAttribute('aria-expanded', 'false');
            }
        });

        if (visualizar) {
            carregarDemonstracao();
        } else {
            await carregarDadosReais();
        }
    }

    inicializar();
});
