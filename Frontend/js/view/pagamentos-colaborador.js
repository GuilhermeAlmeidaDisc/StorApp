
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const painelApi = window.painelColaboradorFetch;
    const visualizar = new URLSearchParams(location.search).get('visualizar') === '1';

    const $ = seletor => document.querySelector(seletor);
    const formatarMoeda = valor => Number(valor || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, caractere => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caractere]);

    let pagamentos = [];
    let conectado = false;

    const demonstracao = [
        {
            servico: 'Instalação de chuveiro',
            data: '2026-12-12',
            valor: 180,
            comissao: 27,
            destinado: 153,
            status: 'pago',
            repasse: 'concluido'
        },
        {
            servico: 'Manutenção elétrica',
            data: '2026-12-10',
            valor: 250,
            comissao: 37.50,
            destinado: 212.50,
            status: 'pago',
            repasse: 'aguardando_liberacao'
        },
        {
            servico: 'Reparo hidráulico',
            data: '2026-12-08',
            valor: 120,
            comissao: 18,
            destinado: 102,
            status: 'pendente',
            repasse: 'nao_iniciado'
        },
        {
            servico: 'Instalação de torneira',
            data: '2026-12-05',
            valor: 90,
            comissao: 13.50,
            destinado: 76.50,
            status: 'falhou',
            repasse: 'nao_iniciado'
        }
    ];

    function exibirMensagem(mensagem) {
        const elemento = $('#mensagemFinanceiro');
        if (elemento) elemento.textContent = mensagem;
    }

    function atualizarGateway() {
        const status = $('#statusContaGateway');
        const indicador = $('#indicadorGateway');
        const botao = $('#btnConectarMercadoPago');

        if (status) status.textContent = conectado ? 'Conta conectada' : 'Conta não conectada';
        if (indicador) indicador.classList.toggle('conectado', conectado);

        if (botao) {
            botao.innerHTML = conectado
                ? '<i class="fas fa-check"></i> Conta conectada'
                : '<i class="fas fa-link"></i> Conectar Mercado Pago';
        }
    }

    function atualizarResumo() {
        const pagos = pagamentos.filter(p => p.status === 'pago');
        const pendentes = pagamentos.filter(p => p.status === 'pendente');

        const recebido = pagos.reduce((total, p) => total + Number(p.valor || 0), 0);
        const pendente = pendentes.reduce((total, p) => total + Number(p.valor || 0), 0);
        const comissoes = pagos.reduce((total, p) => total + Number(p.comissao || 0), 0);
        const destinado = pagos.reduce((total, p) => total + Number(p.destinado || 0), 0);

        $('#totalRecebido').textContent = formatarMoeda(recebido);
        $('#totalPendente').textContent = formatarMoeda(pendente);
        $('#totalComissoes').textContent = formatarMoeda(comissoes);
        $('#totalDestinado').textContent = formatarMoeda(destinado);
    }

    function obterStatus(status) {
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

    function formatarData(data) {
        if (!data) return '—';

        const dataObj = new Date(`${String(data).slice(0, 10)}T12:00:00`);

        return Number.isNaN(dataObj.getTime())
            ? '—'
            : dataObj.toLocaleDateString('pt-BR');
    }

    function renderizarPagamentos() {
        const lista = $('#listaPagamentos');
        const statusFiltro = $('#filtroStatus').value;
        const periodo = $('#filtroPeriodo').value;

        const limite = periodo === 'todos'
            ? null
            : new Date(Date.now() - Number(periodo) * 86400000);

        const filtrados = pagamentos.filter(p => {
            const data = new Date(`${String(p.data).slice(0, 10)}T12:00:00`);

            return (statusFiltro === 'todos' || p.status === statusFiltro) &&
                (!limite || data >= limite);
        });

        if (!filtrados.length) {
            lista.innerHTML = '<tr><td colspan="7" class="financeiro-vazio">Nenhuma movimentação encontrada.</td></tr>';
            return;
        }

        lista.innerHTML = filtrados.map(p => `
            <tr>
                <td>${escapar(p.servico)}</td>
                <td>${formatarData(p.data)}</td>
                <td>${formatarMoeda(p.valor)}</td>
                <td>${formatarMoeda(p.comissao)}</td>
                <td>${formatarMoeda(p.destinado)}</td>
                <td>${escapar(obterStatus(p.status))}</td>
                <td>${escapar(obterStatus(p.repasse))}</td>
            </tr>
        `).join('');
    }

    function carregarNotificacoes(notificacoes = []) {
        const lista = $('#listaNotificacoes');
        const naoLidas = notificacoes.filter(n => !n.lida);

        $('#totalNotificacoes').textContent = naoLidas.length;
        $('#indicadorNotificacoes').classList.toggle('ativo', naoLidas.length > 0);

        lista.innerHTML = notificacoes.length
            ? notificacoes.map(n => `
                <div class="notificacao-item ${n.lida ? 'lida' : 'nao-lida'}">
                    <strong>${escapar(n.titulo || 'Notificação')}</strong>
                    <p>${escapar(n.mensagem || n.conteudo || '')}</p>
                </div>
            `).join('')
            : '<p class="notificacoes-vazio">Nenhuma notificação.</p>';
    }

    function configurarNotificacoes() {
        const botao = $('#btnNotificacoes');
        const painel = $('#painelNotificacoes');

        botao.addEventListener('click', () => {
            const aberto = painel.classList.toggle('aberto');
            botao.setAttribute('aria-expanded', String(aberto));
        });

        document.addEventListener('click', evento => {
            if (!evento.target.closest('.notificacoes-container')) {
                painel.classList.remove('aberto');
                botao.setAttribute('aria-expanded', 'false');
            }
        });

        $('#btnMarcarTodasLidas').addEventListener('click', async () => {
            if (visualizar) {
                carregarNotificacoes([]);
                return;
            }

            try {
                await painelApi.marcarTodasNotificacoesComoLidas();
                await buscarNotificacoes();
            } catch (erro) {
                console.error('Erro ao atualizar notificações:', erro);
            }
        });
    }

    async function buscarNotificacoes() {
        try {
            const resultado = await painelApi.buscarNotificacoesColaborador();
            carregarNotificacoes(Array.isArray(resultado) ? resultado : resultado?.notificacoes || []);
        } catch (erro) {
            console.error('Erro ao buscar notificações:', erro);
        }
    }

    function configurarSidebar() {
        const sidebar = $('.sidebar');
        const overlay = $('#sidebarOverlay');

        const fechar = () => {
            sidebar.classList.remove('sidebar-aberta');
            overlay.classList.remove('ativo');
        };

        $('#btnMenuMobile').addEventListener('click', () => {
            sidebar.classList.add('sidebar-aberta');
            overlay.classList.add('ativo');
        });

        $('#btnFecharSidebar').addEventListener('click', fechar);
        overlay.addEventListener('click', fechar);

        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                fechar();
                $('#painelNotificacoes').classList.remove('aberto');
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 991) fechar();
        });
    }

    function configurarFiltros() {
        $('#filtroStatus').addEventListener('change', renderizarPagamentos);
        $('#filtroPeriodo').addEventListener('change', renderizarPagamentos);
    }

    function carregarDemonstracao() {
        pagamentos = [...demonstracao];
        conectado = false;

        $('#nomeColaboradorSidebar').textContent = 'Carlos Oliveira';
        $('#nomeColaboradorHeader').textContent = 'Carlos Oliveira';

        $('#dataAtualizacao').textContent = 'Dados demonstrativos';

        atualizarResumo();
        renderizarPagamentos();
        atualizarGateway();

        carregarNotificacoes([
            {
                titulo: 'Pagamento aprovado',
                mensagem: 'Seu pagamento de R$ 180,00 foi aprovado.',
                lida: false
            },
            {
                titulo: 'Repasse em processamento',
                mensagem: 'Um repasse está aguardando liberação.',
                lida: true
            }
        ]);

        $('#btnConectarMercadoPago').addEventListener('click', () => {
            conectado = !conectado;
            atualizarGateway();

            exibirMensagem(conectado
                ? 'Simulação: conta Mercado Pago conectada.'
                : 'Simulação: conta Mercado Pago desconectada.');
        });

        $('#btnSair').addEventListener('click', () => {
            location.href = '../index.html';
        });
    }

    async function iniciarNormal() {
        if (!painelApi) {
            location.href = 'login.html';
            return;
        }

        const sessao = painelApi.obterSessao();

        if (!sessao) {
            location.href = 'login.html';
            return;
        }

        try {
            const perfil = await painelApi.buscarPerfilColaborador();
            const colaborador = perfil?.colaborador || perfil?.usuario || perfil;

            const nome = colaborador?.nome || 'Colaborador';

            $('#nomeColaboradorSidebar').textContent = nome;
            $('#nomeColaboradorHeader').textContent = nome;

            await buscarNotificacoes();

            $('#dataAtualizacao').textContent = 'Dados financeiros ainda não disponíveis';

            exibirMensagem(
                'A consulta financeira ainda aguarda a implementação dos endpoints no backend.'
            );

            $('#btnConectarMercadoPago').addEventListener('click', () => {
                exibirMensagem(
                    'A conexão OAuth do Mercado Pago ainda precisa ser integrada a esta página.'
                );
            });

            $('#btnSair').addEventListener('click', () => {
                painelApi.encerrarSessao();
            });
        } catch (erro) {
            console.error('Erro ao carregar dados:', erro);
            exibirMensagem('Não foi possível carregar os dados do colaborador.');
        }
    }

    configurarSidebar();
    configurarNotificacoes();
    configurarFiltros();

    if (visualizar) {
        carregarDemonstracao();
    } else {
        iniciarNormal();
    }
});
