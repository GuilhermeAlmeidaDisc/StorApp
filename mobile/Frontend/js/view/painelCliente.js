
document.addEventListener('DOMContentLoaded', () => {

    const api = window.painelClienteFetch;

    const modoVisualizacao =
    new URLSearchParams(window.location.search).get('visualizar') === '1';

    if (!api) {
        console.error('painelClienteFetch não foi carregado.');
        return;
    }

    // ======================================================
    // ELEMENTOS
    // ======================================================

    const nomeClienteHeader = document.getElementById('nomeClienteHeader');
    const nomeClienteSidebar = document.getElementById('nomeClienteSidebar');
    const nomeCliente = document.getElementById('nomeCliente');
    const nomeClientePerfil = document.getElementById('nomeClientePerfil');

    const totalPendentes = document.getElementById('totalPendentes');
    const totalAceitos = document.getElementById('totalAceitos');
    const totalAndamento = document.getElementById('totalAndamento');
    const totalConcluidos = document.getElementById('totalConcluidos');

    const listaPedidos = document.getElementById('listaPedidos');

    const btnMenuMobile = document.getElementById('btnMenuMobile');
    const sidebar = document.querySelector('.sidebar');
    const btnSair = document.getElementById('btnSair');

    // Notificações
    const btnNotificacoes = document.getElementById('btnNotificacoes');
    const painelNotificacoes = document.getElementById('painelNotificacoes');
    const listaNotificacoes = document.getElementById('listaNotificacoes');
    const indicadorNotificacoes = document.getElementById('indicadorNotificacoes');
    const btnMarcarTodasLidas = document.getElementById('btnMarcarTodasLidas');
    const totalNotificacoes = document.getElementById('totalNotificacoes');

    // ======================================================
    // FUNÇÕES AUXILIARES
    // ======================================================

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[caractere]);
    }

    function formatarMoeda(valor) {
        const numero = Number(valor);

        if (!Number.isFinite(numero) || numero <= 0) {
            return 'A combinar';
        }

        return numero.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    function formatarData(data) {
        if (!data) return 'Data não informada';

        const dataObjeto = new Date(
            String(data).replace(' ', 'T')
        );

        if (Number.isNaN(dataObjeto.getTime())) {
            return 'Data não disponível';
        }

        return dataObjeto.toLocaleDateString('pt-BR');
    }

    // ======================================================
    // PERFIL
    // ======================================================

    async function carregarPerfil() {
        const resultado = await api.buscarPerfilCliente();
        const usuario = resultado.usuario;

        if (!usuario) {
            throw new Error('Não foi possível carregar seu perfil.');
        }

        const primeiroNome =
            usuario.nome?.trim().split(/\s+/)[0] || 'Cliente';

        if (nomeClienteHeader) {
            nomeClienteHeader.textContent = primeiroNome;
        }

        if (nomeClienteSidebar) {
            nomeClienteSidebar.textContent = usuario.nome || 'Cliente';
        }

        if (nomeCliente) nomeCliente.textContent = primeiroNome;
        if (nomeClientePerfil) nomeClientePerfil.textContent = usuario.nome || 'Sua conta StorAPP';
    }

    // ======================================================
    // PEDIDOS
    // ======================================================

    function obterStatus(status) {
        const statusMapeados = {
            pendente: 'Pendente',
            aceito: 'Aceito',
            em_andamento: 'Em andamento',
            concluido: 'Concluído',
            cancelado: 'Cancelado',
            recusado: 'Recusado'
        };

        return statusMapeados[status] || 'Desconhecido';
    }

    function atualizarResumo(pedidos) {
        const contagens = {
            pendente: 0,
            aceito: 0,
            em_andamento: 0,
            concluido: 0
        };

        pedidos.forEach(pedido => {
            if (Object.hasOwn(contagens, pedido.status)) {
                contagens[pedido.status]++;
            }
        });

        if (totalPendentes) {
            totalPendentes.textContent = contagens.pendente;
        }

        if (totalAceitos) {
            totalAceitos.textContent = contagens.aceito;
        }

        if (totalAndamento) {
            totalAndamento.textContent = contagens.em_andamento;
        }

        if (totalConcluidos) {
            totalConcluidos.textContent = contagens.concluido;
        }
    }

    function exibirMensagemLista(mensagem) {
        if (!listaPedidos) return;

        listaPedidos.innerHTML = `
            <div class="estado-vazio">
                <i class="fa-solid fa-circle-info"></i>
                <p>${escaparHTML(mensagem)}</p>
            </div>
        `;
    }

    function criarCardPedido(pedido) {
        const status = String(pedido.status || '').toLowerCase();
        const classeStatus = ['pendente','aceito','em_andamento','concluido','cancelado','recusado'].includes(status)
            ? status : 'desconhecido';
        const nomeServico = escaparHTML(pedido.titulo_servico || 'Serviço');
        const profissional = escaparHTML(pedido.nome_colaborador || 'Profissional');
        const data = formatarData(pedido.data_agendada);
        return `
            <article class="solicitacao-item cliente-pedido-item">
                <div class="solicitacao-informacoes">
                    <div class="solicitacao-avatar"><i class="fa-solid fa-clipboard-list"></i></div>
                    <div class="cliente-pedido-detalhes">
                        <strong>${nomeServico}</strong>
                        <span>Pedido #${escaparHTML(pedido.id)} · ${profissional} · ${data}</span>
                    </div>
                </div>
                <div class="cliente-pedido-lateral">
                    <span class="solicitacao-status ${classeStatus}">${escaparHTML(obterStatus(status))}</span>
                    <span class="cliente-pedido-valor">${formatarMoeda(pedido.valor_total)}</span>
                </div>
            </article>
        `;
    }

    async function carregarPedidos() {
        const resultado = await api.buscarPedidosCliente();
        const pedidos = resultado.pedidos;

        if (!Array.isArray(pedidos)) {
            throw new Error('O servidor retornou uma lista de pedidos inválida.');
        }

        atualizarResumo(pedidos);

        if (pedidos.length === 0) {
            exibirMensagemLista(
                'Você ainda não possui pedidos. Explore os serviços disponíveis!'
            );
            return;
        }

        listaPedidos.innerHTML = pedidos
            .slice(0, 5)
            .map(criarCardPedido)
            .join('');
    }

    // ======================================================
    // NOTIFICAÇÕES
    // ======================================================

    function obterIconeNotificacao(tipo) {
        const icones = {
            nova_mensagem: 'fa-comments',
            pedido: 'fa-clipboard-list',
            pagamento: 'fa-credit-card',
            avaliacao: 'fa-star',
            sistema: 'fa-circle-info'
        };

        return icones[tipo] || 'fa-bell';
    }

    function atualizarIndicador(total) {
        if (!indicadorNotificacoes) return;

        const quantidade = Number(total) || 0;

        indicadorNotificacoes.textContent =
            quantidade > 99 ? '99+' : quantidade;

        indicadorNotificacoes.hidden = quantidade === 0;
    }

    async function carregarContadorNotificacoes() {
        const resultado = await api.contarNotificacoesNaoLidas();

        atualizarIndicador(resultado.total);
    }

    function exibirEstadoNotificacoes(mensagem, icone = 'fa-bell') {
        listaNotificacoes.innerHTML = `
            <div class="notificacoes-vazio">
                <i class="fa-solid ${icone}"></i>
                <p>${escaparHTML(mensagem)}</p>
            </div>
        `;
    }

    function criarCardNotificacao(notificacao) {
        const lida = notificacao.lida_em !== null &&
            notificacao.lida_em !== undefined;

        const classeLeitura = lida ? 'lida' : 'nao-lida';

        const icone = obterIconeNotificacao(notificacao.tipo);

        return `
            <article class="notificacao-card ${classeLeitura}"
                data-id="${escaparHTML(notificacao.id)}">

                <div class="notificacao-icone">
                    <i class="fa-solid ${icone}"></i>
                </div>

                <div class="notificacao-conteudo">

                    <div class="notificacao-texto">
                        <h3>${escaparHTML(notificacao.titulo)}</h3>

                        <p>${escaparHTML(notificacao.mensagem)}</p>

                        <span class="notificacao-data">
                            <i class="fa-regular fa-clock"></i>
                            ${formatarData(notificacao.criada_em)}
                        </span>
                    </div>

                    <div class="notificacao-acoes">

                        ${!lida ? `
                            <button type="button"
                                class="btn-notificacao-lida"
                                data-acao="marcar-lida"
                                data-id="${escaparHTML(notificacao.id)}">
                                Marcar como lida
                            </button>
                        ` : ''}

                        <button type="button"
                            class="btn-notificacao-excluir"
                            data-acao="excluir"
                            data-id="${escaparHTML(notificacao.id)}"
                            aria-label="Excluir notificação">
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>

                </div>

            </article>
        `;
    }

    async function carregarNotificacoes() {
        if (!listaNotificacoes) return;

        if (modoVisualizacao) {
            iniciarVisualizacaoNotificacoes();
            return;
        }

        listaNotificacoes.innerHTML = `
            <div class="notificacoes-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Carregando notificações...
            </div>
        `;

        try {
            const resultado = await api.buscarNotificacoesCliente();
            const notificacoes = resultado.dados;

            if (!Array.isArray(notificacoes)) {
                throw new Error('Lista de notificações inválida.');
            }

            if (totalNotificacoes) {
                totalNotificacoes.textContent =
                    `${notificacoes.length} notificação(ões)`;
            }

            if (notificacoes.length === 0) {
                exibirEstadoNotificacoes(
                    'Você ainda não possui notificações.'
                );
                return;
            }

            listaNotificacoes.innerHTML = notificacoes
                .map(criarCardNotificacao)
                .join('');

            await carregarContadorNotificacoes();

        } catch (erro) {
            console.error('Erro ao carregar notificações:', erro);

            exibirEstadoNotificacoes(
                erro.message || 'Não foi possível carregar as notificações.',
                'fa-circle-exclamation'
            );
        }
    }

    function abrirPainelNotificacoes() {
        if (!painelNotificacoes || !btnNotificacoes) return;

        painelNotificacoes.hidden = false;
        btnNotificacoes.setAttribute('aria-expanded', 'true');

        carregarNotificacoes();
    }

    function fecharPainelNotificacoes() {
        if (!painelNotificacoes || !btnNotificacoes) return;

        painelNotificacoes.hidden = true;
        btnNotificacoes.setAttribute('aria-expanded', 'false');
    }

    function controlarPainelNotificacoes() {
        if (!btnNotificacoes || !painelNotificacoes) return;

        btnNotificacoes.addEventListener('click', () => {
            const aberto = !painelNotificacoes.hidden;

            if (aberto) {
                fecharPainelNotificacoes();
            } else {
                abrirPainelNotificacoes();
            }
        });

        document.addEventListener('click', evento => {
            if (
                !painelNotificacoes.hidden &&
                !painelNotificacoes.contains(evento.target) &&
                !btnNotificacoes.contains(evento.target)
            ) {
                fecharPainelNotificacoes();
            }
        });

        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                fecharPainelNotificacoes();
            }
        });
    }

    async function controlarAcoesNotificacoes(evento) {
        const botao = evento.target.closest('[data-acao]');

        if (!botao) return;

        const acao = botao.dataset.acao;
        const id = botao.dataset.id;


        if (modoVisualizacao) {
            const card = botao.closest('.notificacao-card');

            if (acao === 'marcar-lida' && card) {
                card.classList.remove('nao-lida');
                card.classList.add('lida');
                botao.remove();
                atualizarIndicador(
                    document.querySelectorAll(
                        '.notificacao-card.nao-lida'
                    ).length
                );
            }

            if (acao === 'excluir' && card) {
                card.remove();

                if (listaNotificacoes.children.length === 0) {
                    exibirEstadoNotificacoes(
                        'Você não possui notificações.'
                    );
                }
            }

            return;
        }


        if (!id) return;

        botao.disabled = true;

        try {
            if (acao === 'marcar-lida') {
                await api.marcarNotificacaoComoLida(id);
            }

            if (acao === 'excluir') {
                await api.excluirNotificacao(id);
            }

            await carregarNotificacoes();

        } catch (erro) {
            console.error('Erro ao executar ação da notificação:', erro);
            alert(erro.message || 'Não foi possível realizar a operação.');
            botao.disabled = false;
        }
    }

    async function marcarTodasNotificacoesComoLidas() {
        if (!btnMarcarTodasLidas) return;

        btnMarcarTodasLidas.disabled = true;

        try {
            await api.marcarTodasNotificacoesComoLidas();
            await carregarNotificacoes();

        } catch (erro) {
            console.error('Erro ao marcar notificações:', erro);
            alert(erro.message || 'Não foi possível marcar as notificações.');

        } finally {
            btnMarcarTodasLidas.disabled = false;
        }
    }

    // ======================================================
    // MENU MOBILE
    // ======================================================

    function controlarMenuMobile() {
        const btnFechar = document.getElementById('btnFecharSidebar');
        const overlay = document.getElementById('sidebarOverlay');
        if (!btnMenuMobile || !sidebar) return;

        function fecharMenu() {
            sidebar.classList.remove('aberto');
            overlay?.classList.remove('ativo');
            document.body.classList.remove('sidebar-aberta');
            btnMenuMobile.setAttribute('aria-expanded', 'false');
        }

        function abrirMenu() {
            sidebar.classList.add('aberto');
            overlay?.classList.add('ativo');
            document.body.classList.add('sidebar-aberta');
            btnMenuMobile.setAttribute('aria-expanded', 'true');
        }

        btnMenuMobile.addEventListener('click', () => {
            sidebar.classList.contains('aberto') ? fecharMenu() : abrirMenu();
        });
        btnFechar?.addEventListener('click', fecharMenu);
        overlay?.addEventListener('click', fecharMenu);
        sidebar.querySelectorAll('a').forEach(link => link.addEventListener('click', fecharMenu));
        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') fecharMenu();
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) fecharMenu();
        });
    }

    // ======================================================
    // ENCERRAR SESSÃO
    // ======================================================

    function controlarLogout() {
        if (!btnSair) return;

        btnSair.addEventListener('click', () => {
            api.encerrarSessao();
            window.location.href = 'login.html';
        });
    }

    // ======================================================
    // INICIALIZAÇÃO
    // ======================================================

    function iniciarVisualizacao() {

        // Dados fictícios do cliente
        if (nomeClienteHeader) nomeClienteHeader.textContent = 'Guilherme';
        if (nomeClienteSidebar) nomeClienteSidebar.textContent = 'Guilherme Almeida';
        if (nomeCliente) nomeCliente.textContent = 'Guilherme';
        if (nomeClientePerfil) nomeClientePerfil.textContent = 'Guilherme Almeida';

        // Pedidos fictícios
        const pedidosDemo = [
            {
                id: 105,
                status: 'pendente',
                titulo_servico: 'Instalação de ventilador',
                nome_colaborador: 'Carlos Oliveira',
                data_agendada: '2026-12-15 10:00:00',
                valor_total: 180
            },
            {
                id: 104,
                status: 'aceito',
                titulo_servico: 'Manutenção elétrica',
                nome_colaborador: 'Roberto Santos',
                data_agendada: '2026-12-16 14:00:00',
                valor_total: 250
            },
            {
                id: 103,
                status: 'em_andamento',
                titulo_servico: 'Reparo hidráulico',
                nome_colaborador: 'Marcos Lima',
                data_agendada: '2026-12-11 15:00:00',
                valor_total: 120
            },
            {
                id: 102,
                status: 'concluido',
                titulo_servico: 'Montagem de móveis',
                nome_colaborador: 'André Costa',
                data_agendada: '2026-12-08 09:00:00',
                valor_total: 200
            }
        ];

        atualizarResumo(pedidosDemo);

        listaPedidos.innerHTML = pedidosDemo
            .map(criarCardPedido)
            .join('');

        // Notificações fictícias
        atualizarIndicador(3);

        if (totalNotificacoes) {
            totalNotificacoes.textContent = '4 notificações';
        }

        const notificacoesDemo = [
            {
                id: 1,
                tipo: 'pedido',
                titulo: 'Pedido aceito!',
                mensagem: 'Roberto Santos aceitou seu pedido de manutenção elétrica.',
                lida_em: null,
                criada_em: '2026-12-11 14:30:00'
            },
            {
                id: 2,
                tipo: 'pagamento',
                titulo: 'Pagamento confirmado',
                mensagem: 'Seu pagamento foi confirmado com sucesso.',
                lida_em: null,
                criada_em: '2026-12-11 13:20:00'
            },
            {
                id: 3,
                tipo: 'nova_mensagem',
                titulo: 'Nova mensagem',
                mensagem: 'Carlos Oliveira enviou uma mensagem sobre seu pedido.',
                lida_em: null,
                criada_em: '2026-12-11 11:00:00'
            },
            {
                id: 4,
                tipo: 'sistema',
                titulo: 'Bem-vindo ao StorAPP!',
                mensagem: 'Agora você pode encontrar profissionais e acompanhar seus pedidos.',
                lida_em: '2026-12-10 10:00:00',
                criada_em: '2026-12-10 09:00:00'
            }
        ];

        listaNotificacoes.innerHTML = notificacoesDemo
            .map(criarCardNotificacao)
            .join('');
    }

    function iniciarVisualizacaoNotificacoes() {
        const notificacoesDemo = [
            {
                id: 1,
                tipo: 'pedido',
                titulo: 'Pedido aceito!',
                mensagem: 'Seu profissional aceitou o pedido.',
                lida_em: null,
                criada_em: '2026-12-11 14:30:00'
            },
            {
                id: 2,
                tipo: 'pagamento',
                titulo: 'Pagamento confirmado',
                mensagem: 'Seu pagamento foi confirmado.',
                lida_em: null,
                criada_em: '2026-12-11 13:20:00'
            },
            {
                id: 3,
                tipo: 'nova_mensagem',
                titulo: 'Nova mensagem',
                mensagem: 'Você recebeu uma mensagem de um profissional.',
                lida_em: null,
                criada_em: '2026-12-11 11:00:00'
            }
        ];

        if (totalNotificacoes) {
            totalNotificacoes.textContent = '3 notificações';
        }

        listaNotificacoes.innerHTML = notificacoesDemo
            .map(criarCardNotificacao)
            .join('');

        atualizarIndicador(3);
    }

    
async function iniciarPainel() {
    try {
        controlarMenuMobile();
        controlarPainelNotificacoes();

        if (listaNotificacoes) {
            listaNotificacoes.addEventListener(
                'click',
                controlarAcoesNotificacoes
            );
        }

        if (modoVisualizacao) {
            iniciarVisualizacao();

            if (btnMarcarTodasLidas) {
                btnMarcarTodasLidas.addEventListener(
                    'click',
                    iniciarVisualizacaoNotificacoes
                );
            }

            return;
        }

        api.obterSessao();

        controlarLogout();

        if (btnMarcarTodasLidas) {
            btnMarcarTodasLidas.addEventListener(
                'click',
                marcarTodasNotificacoesComoLidas
            );
        }

        await carregarPerfil();
        await carregarPedidos();

        try {
            await carregarContadorNotificacoes();
        } catch (erro) {
            console.error('Erro ao carregar contador:', erro);
        }

    } catch (erro) {
        console.error('Erro ao inicializar painel:', erro);

        if (
            erro.message.includes('sessão') ||
            erro.message.includes('exclusiva')
        ) {
            api.encerrarSessao();
            window.location.href = 'login.html';
            return;
        }

        exibirMensagemLista(
            erro.message || 'Não foi possível carregar o painel.'
        );
    }
}


    iniciarPainel();

});
