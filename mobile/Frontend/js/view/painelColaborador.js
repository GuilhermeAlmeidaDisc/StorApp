
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    // CONFIGURAÇÕES
    const api = window.painelColaboradorFetch;
    const modoVisualizacao = new URLSearchParams(window.location.search).get('visualizar') === '1';

    if (!api) {
        console.error('painelColaboradorFetch não foi carregado.');
        return;
    }

    // ELEMENTOS
    const elementos = {
        nomeSidebar: document.getElementById('nomeColaboradorSidebar'),
        nomeHeader: document.getElementById('nomeColaboradorHeader'),
        nomeBoasVindas: document.getElementById('nomeColaborador'),
        totalPendentes: document.getElementById('totalPendentes'),
        totalEmAndamento: document.getElementById('totalEmAndamento'),
        totalConcluidos: document.getElementById('totalConcluidos'),
        mediaAvaliacao: document.getElementById('mediaAvaliacao'),
        quantidadeAvaliacoes: document.getElementById('quantidadeAvaliacoes'),
        listaSolicitacoes: document.getElementById('listaSolicitacoes'),
        nomePerfil: document.getElementById('nomePerfilColaborador'),
        localizacao: document.getElementById('localizacaoColaborador'),
        notaPerfil: document.getElementById('notaPerfilColaborador'),
        textoAvaliacoes: document.getElementById('textoAvaliacoes'),
        statusPerfil: document.getElementById('statusPerfil'),
        mensagemFeedback: document.getElementById('mensagemFeedback'),
        sidebar: document.getElementById('sidebar'),
        btnMenuMobile: document.getElementById('btnMenuMobile'),
        btnFecharSidebar: document.getElementById('btnFecharSidebar'),
        sidebarOverlay: document.getElementById('sidebarOverlay'),
        btnSair: document.getElementById('btnSair'),
        btnNotificacoes: document.getElementById('btnNotificacoes'),
        painelNotificacoes: document.getElementById('painelNotificacoes'),
        indicadorNotificacoes: document.getElementById('indicadorNotificacoes'),
        totalNotificacoes: document.getElementById('totalNotificacoes'),
        btnMarcarTodasLidas: document.getElementById('btnMarcarTodasLidas'),
        listaNotificacoes: document.getElementById('listaNotificacoes')
    };

    let pedidos = [];
    let notificacoes = [];

    // DADOS DE VISUALIZAÇÃO
    const dadosDemonstracao = {
        perfil: {
            id: 2,
            nome: 'Carlos Oliveira',
            email: 'carlos@email.com',
            telefone: '(11) 99999-9999',
            tipo: 'colaborador',
            cidade: 'São Paulo',
            uf: 'SP',
            media_avaliacao: 4.8,
            quantidade_avaliacoes: 24,
            verificado: true
        },

        pedidos: [
            {
                id: 105,
                cliente_nome: 'Mariana Costa',
                servico_titulo: 'Instalação elétrica',
                data_agendada: '2026-12-15 10:00:00',
                status: 'pendente',
                valor_total: 180
            },
            {
                id: 104,
                cliente_nome: 'Roberto Almeida',
                servico_titulo: 'Manutenção hidráulica',
                data_agendada: '2026-12-14 14:00:00',
                status: 'aceito',
                valor_total: 250
            },
            {
                id: 103,
                cliente_nome: 'Fernanda Lima',
                servico_titulo: 'Reparo de torneira',
                data_agendada: '2026-12-13 09:00:00',
                status: 'em_andamento',
                valor_total: 90
            },
            {
                id: 102,
                cliente_nome: 'Paulo Mendes',
                servico_titulo: 'Instalação de chuveiro',
                data_agendada: '2026-12-10 11:00:00',
                status: 'concluido',
                valor_total: 150
            }
        ],

        notificacoes: [
            {
                id: 1,
                titulo: 'Nova solicitação',
                mensagem: 'Você recebeu uma nova solicitação de serviço.',
                lida: false,
                criada_em: '2026-12-13T09:30:00'
            },
            {
                id: 2,
                titulo: 'Avaliação recebida',
                mensagem: 'Um cliente avaliou seu atendimento.',
                lida: false,
                criada_em: '2026-12-12T15:00:00'
            },
            {
                id: 3,
                titulo: 'Serviço concluído',
                mensagem: 'Seu atendimento foi finalizado.',
                lida: true,
                criada_em: '2026-12-11T12:00:00'
            }
        ]
    };

    // UTILITÁRIOS
    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => {
            const caracteres = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };

            return caracteres[caractere];
        });
    }

    function obterDadosObjeto(resposta, chave) {
        if (!resposta) return {};
        if (resposta[chave]) return resposta[chave];
        if (resposta.usuario) return resposta.usuario;
        return resposta;
    }

    function obterLista(resposta, chave) {
        if (Array.isArray(resposta)) return resposta;
        if (Array.isArray(resposta?.[chave])) return resposta[chave];
        return [];
    }

    function obterNomeCompleto(nome) {
        return String(nome || 'Colaborador').trim();
    }

    function formatarData(data) {
        if (!data) return 'Data não informada';

        const partes = String(data).match(/^(\d{4})-(\d{2})-(\d{2})/);

        if (partes) return `${partes[3]}/${partes[2]}/${partes[1]}`;

        const dataConvertida = new Date(data);

        return Number.isNaN(dataConvertida.getTime())
            ? 'Data não informada'
            : dataConvertida.toLocaleDateString('pt-BR');
    }

    function exibirFeedback(mensagem, tipo = 'sucesso') {
        if (!elementos.mensagemFeedback) return;

        elementos.mensagemFeedback.textContent = mensagem;
        elementos.mensagemFeedback.className = `colaborador-feedback ${tipo}`;
        elementos.mensagemFeedback.hidden = false;
    }

    function esconderFeedback() {
        if (!elementos.mensagemFeedback) return;

        elementos.mensagemFeedback.hidden = true;
        elementos.mensagemFeedback.textContent = '';
    }

    // PERFIL
    function atualizarPerfil(perfil) {
        const nome = obterNomeCompleto(perfil.nome);
        const colaborador = perfil.colaborador || perfil;

        [
            elementos.nomeSidebar,
            elementos.nomeHeader,
            elementos.nomeBoasVindas,
            elementos.nomePerfil
        ].forEach(elemento => {
            if (elemento) elemento.textContent = nome;
        });

        const localizacao = [perfil.cidade || '', perfil.uf || '']
            .filter(Boolean)
            .join(' - ');

        if (elementos.localizacao) {
            elementos.localizacao.textContent = localizacao || 'Localização não informada';
        }

        const media = Number(colaborador.media_avaliacao ?? colaborador.mediaAvaliacao);
        const quantidade = Number(
            colaborador.quantidade_avaliacoes ??
            colaborador.total_avaliacoes ??
            colaborador.quantidadeAvaliacoes
        );

        if (elementos.mediaAvaliacao) {
            elementos.mediaAvaliacao.textContent =
                Number.isFinite(media) && media > 0 ? media.toFixed(1) : '—';
        }

        if (elementos.notaPerfil) {
            elementos.notaPerfil.textContent =
                Number.isFinite(media) && media > 0 ? media.toFixed(1) : '—';
        }

        if (elementos.quantidadeAvaliacoes) {
            elementos.quantidadeAvaliacoes.textContent =
                Number.isFinite(quantidade) && quantidade >= 0
                    ? `${quantidade} avaliações`
                    : 'Média das avaliações';
        }

        if (elementos.textoAvaliacoes) {
            elementos.textoAvaliacoes.textContent =
                Number.isFinite(quantidade) && quantidade >= 0
                    ? quantidade === 1 ? '1 avaliação' : `${quantidade} avaliações`
                    : 'Quantidade não disponível';
        }

        if (elementos.statusPerfil) {
            elementos.statusPerfil.innerHTML = `
                <span class="status-indicador"></span>
                ${colaborador.verificado === 1 || colaborador.verificado === true
                    ? 'Perfil verificado'
                    : 'Perfil profissional'}
            `;
        }
    }

    // INDICADORES
    function atualizarIndicadores(lista) {
        elementos.totalPendentes.textContent = lista.filter(p => p.status === 'pendente').length;
        elementos.totalEmAndamento.textContent = lista.filter(p => p.status === 'em_andamento').length;
        elementos.totalConcluidos.textContent = lista.filter(p => p.status === 'concluido').length;
    }

    // SOLICITAÇÕES
    function obterTextoStatus(status) {
        const textos = {
            pendente: 'Pendente',
            aceito: 'Aceito',
            em_andamento: 'Em andamento',
            concluido: 'Concluído',
            cancelado: 'Cancelado',
            recusado: 'Recusado'
        };

        return textos[status] || 'Indefinido';
    }

    function renderizarSolicitacoes() {
        if (!pedidos.length) {
            elementos.listaSolicitacoes.innerHTML = `
                <div class="colaborador-vazio">
                    <i class="fa-regular fa-clipboard"></i>
                    <strong>Nenhuma solicitação encontrada</strong>
                    <span>Quando você receber pedidos, eles aparecerão aqui.</span>
                </div>
            `;
            return;
        }

        const recentes = [...pedidos]
            .sort((a, b) => Number(b.id) - Number(a.id))
            .slice(0, 5);

        elementos.listaSolicitacoes.innerHTML = recentes.map(pedido => {
            const cliente = escaparHTML(
                pedido.cliente_nome || pedido.nome_cliente || pedido.nome || 'Cliente'
            );

            const servico = escaparHTML(
                pedido.servico_titulo || pedido.titulo_servico ||
                pedido.servico_nome || 'Serviço solicitado'
            );

            const status = String(pedido.status || '').toLowerCase();
            const data = formatarData(pedido.data_agendada);

            return `
                <article class="solicitacao-item">
                    <div class="solicitacao-informacoes">
                        <div class="solicitacao-avatar">
                            <i class="fa-solid fa-user"></i>
                        </div>

                        <div class="solicitacao-detalhes">
                            <strong>${cliente}</strong>
                            <span>${servico} · ${data}</span>
                        </div>
                    </div>

                    <span class="solicitacao-status ${escaparHTML(status)}">
                        ${obterTextoStatus(status)}
                    </span>
                </article>
            `;
        }).join('');
    }

    // NOTIFICAÇÕES
    function notificacaoEstaLida(notificacao) {
        return Boolean(
            notificacao.lida === true ||
            notificacao.lida === 1 ||
            notificacao.lida_em
        );
    }

    function atualizarContadorNotificacoes() {
        const naoLidas = notificacoes.filter(n => !notificacaoEstaLida(n)).length;

        elementos.totalNotificacoes.textContent = `${naoLidas} não lidas`;
        elementos.indicadorNotificacoes.hidden = naoLidas === 0;
    }

    function renderizarNotificacoes() {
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

        elementos.listaNotificacoes.innerHTML = notificacoes.map(notificacao => {
            const lida = notificacaoEstaLida(notificacao);
            const titulo = escaparHTML(notificacao.titulo || notificacao.tipo || 'Notificação');
            const mensagem = escaparHTML(notificacao.mensagem || notificacao.descricao || '');
            const data = formatarData(notificacao.criada_em || notificacao.data_criacao);
            const id = Number(notificacao.id);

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

    async function carregarNotificacoes() {
        try {
            notificacoes = modoVisualizacao
                ? [...dadosDemonstracao.notificacoes]
                : obterLista(await api.buscarNotificacoesColaborador(), 'notificacoes');

            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro ao carregar notificações:', erro);

            elementos.listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <p>Não foi possível carregar as notificações.</p>
                </div>
            `;
        }
    }

    async function marcarNotificacaoComoLida(id) {
        try {
            if (!modoVisualizacao) await api.marcarNotificacaoComoLida(id);

            const notificacao = notificacoes.find(n => Number(n.id) === Number(id));

            if (notificacao) {
                notificacao.lida = true;
                notificacao.lida_em = notificacao.lida_em || new Date().toISOString();
            }

            renderizarNotificacoes();
        } catch (erro) {
            console.error(erro);
            exibirFeedback(erro.message || 'Não foi possível atualizar a notificação.', 'erro');
        }
    }

    async function marcarTodasComoLidas() {
        try {
            if (!modoVisualizacao) await api.marcarTodasNotificacoesComoLidas();

            notificacoes.forEach(n => {
                n.lida = true;
                n.lida_em = n.lida_em || new Date().toISOString();
            });

            renderizarNotificacoes();
        } catch (erro) {
            console.error(erro);
            exibirFeedback(erro.message || 'Não foi possível atualizar as notificações.', 'erro');
        }
    }

    async function excluirNotificacao(id) {
        try {
            if (!modoVisualizacao) await api.excluirNotificacao(id);

            notificacoes = notificacoes.filter(n => Number(n.id) !== Number(id));
            renderizarNotificacoes();
        } catch (erro) {
            console.error(erro);
            exibirFeedback(erro.message || 'Não foi possível excluir a notificação.', 'erro');
        }
    }

    // EVENTOS DAS NOTIFICAÇÕES
    elementos.btnNotificacoes.addEventListener('click', event => {
        event.stopPropagation();
        elementos.painelNotificacoes.hidden = !elementos.painelNotificacoes.hidden;
    });

    elementos.painelNotificacoes.addEventListener('click', event => {
        event.stopPropagation();
    });

    document.addEventListener('click', event => {
        if (
            !elementos.painelNotificacoes.contains(event.target) &&
            !elementos.btnNotificacoes.contains(event.target)
        ) {
            elementos.painelNotificacoes.hidden = true;
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            elementos.painelNotificacoes.hidden = true;
        }
    });

    elementos.btnMarcarTodasLidas.addEventListener('click', marcarTodasComoLidas);

    elementos.listaNotificacoes.addEventListener('click', event => {
        const botao = event.target.closest('button[data-acao]');
        if (!botao) return;

        const id = Number(botao.dataset.id);
        const acao = botao.dataset.acao;

        if (!Number.isSafeInteger(id) || id <= 0) return;

        if (acao === 'lida') marcarNotificacaoComoLida(id);
        if (acao === 'excluir') excluirNotificacao(id);
    });

    // MENU MOBILE
    function fecharSidebar() {
        elementos.sidebar.classList.remove('aberto');
        elementos.sidebarOverlay.classList.remove('ativo');
        document.body.classList.remove('sidebar-aberta');
        elementos.btnMenuMobile.setAttribute('aria-expanded', 'false');
    }

    function abrirSidebar() {
        elementos.sidebar.classList.add('aberto');
        elementos.sidebarOverlay.classList.add('ativo');
        document.body.classList.add('sidebar-aberta');
        elementos.btnMenuMobile.setAttribute('aria-expanded', 'true');
    }

    elementos.btnMenuMobile.addEventListener('click', () => {
        elementos.sidebar.classList.contains('aberto')
            ? fecharSidebar()
            : abrirSidebar();
    });

    elementos.btnFecharSidebar.addEventListener('click', fecharSidebar);
    elementos.sidebarOverlay.addEventListener('click', fecharSidebar);

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') fecharSidebar();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 991) fecharSidebar();
    });

    // ENCERRAR SESSÃO
    elementos.btnSair.addEventListener('click', () => {
        if (modoVisualizacao) {
            window.location.href = 'login.html';
            return;
        }

        api.encerrarSessao();
    });

    // CARREGAR DADOS
    async function carregarDadosDemonstracao() {
        atualizarPerfil(dadosDemonstracao.perfil);

        pedidos = [...dadosDemonstracao.pedidos];

        atualizarIndicadores(pedidos);
        renderizarSolicitacoes();

        await carregarNotificacoes();
    }

    async function carregarDadosReais() {
        try {
            const sessao = api.obterSessao();

            if (!sessao) {
                window.location.href = 'login.html';
                return;
            }

            const [respostaPerfil, respostaPedidos] = await Promise.all([
                api.buscarPerfilColaborador(),
                api.buscarPedidosColaborador()
            ]);

            const perfil = obterDadosObjeto(respostaPerfil, 'perfil');
            atualizarPerfil(perfil);

            pedidos = obterLista(respostaPedidos, 'pedidos');

            atualizarIndicadores(pedidos);
            renderizarSolicitacoes();

            await carregarNotificacoes();
        } catch (erro) {
            console.error('Erro ao carregar painel:', erro);

            exibirFeedback(
                erro.message || 'Não foi possível carregar os dados do painel.',
                'erro'
            );

            elementos.listaSolicitacoes.innerHTML = `
                <div class="colaborador-erro">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <strong>Não foi possível carregar as solicitações.</strong>
                    <span>Tente acessar o painel novamente.</span>
                </div>
            `;
        }
    }

    // INICIALIZAÇÃO
    async function inicializar() {
        if (modoVisualizacao) {
            await carregarDadosDemonstracao();
            return;
        }

        await carregarDadosReais();
    }

    inicializar();
});
