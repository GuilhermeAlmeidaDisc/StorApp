
document.addEventListener('DOMContentLoaded', () => {
    const api = window.mensagensColaboradorFetch;
    const painelApi = window.painelColaboradorFetch;
    const parametros = new URLSearchParams(window.location.search);
    const modoVisualizacao = parametros.get('visualizar') === '1';

    const sidebar = document.getElementById('headerNav');
    const overlay = document.getElementById('sidebarOverlay');
    const btnMenu = document.getElementById('btnMenuMobile');
    const btnFecharSidebar = document.getElementById('btnFecharSidebar');
    const btnSair = document.getElementById('btnSair');

    const listaConversas = document.getElementById('listaConversas');
    const listaMensagens = document.getElementById('listaMensagens');
    const conversaInicial = document.getElementById('conversaInicial');
    const conversaConteudo = document.getElementById('conversaConteudo');
    const mensagensContainer = document.querySelector('.mensagens-container');
    const nomeCliente = document.getElementById('nomeCliente');
    const statusCliente = document.getElementById('statusCliente');
    const referenciaPedido = document.getElementById('referenciaPedido');
    const numeroPedido = document.getElementById('numeroPedido');
    const linkPedido = document.getElementById('linkPedido');
    const formulario = document.getElementById('formMensagem');
    const campoMensagem = document.getElementById('campoMensagem');
    const btnEnviar = document.getElementById('btnEnviarMensagem');

    const btnNotificacoes = document.getElementById('btnNotificacoes');
    const painelNotificacoes = document.getElementById('painelNotificacoes');
    const indicadorNotificacoes = document.getElementById('indicadorNotificacoes');
    const totalNotificacoes = document.getElementById('totalNotificacoes');
    const btnMarcarTodasLidas = document.getElementById('btnMarcarTodasLidas');
    const listaNotificacoes = document.getElementById('listaNotificacoes');

    let conversas = [];
    let mensagens = [];
    let notificacoes = [];
    let conversaAtiva = null;
    let sessao = null;

    const conversasDemo = [
        {
            id: 1,
            pedido_id: 101,
            cliente_id: 10,
            cliente_nome: 'Ana Silva',
            ultima_mensagem: 'Gostaria de confirmar o horário do atendimento.',
            atualizada_em: new Date().toISOString(),
            nao_lidas: 1
        },
        {
            id: 2,
            pedido_id: 102,
            cliente_id: 11,
            cliente_nome: 'Marcos Santos',
            ultima_mensagem: 'Obrigado pelo atendimento!',
            atualizada_em: new Date(Date.now() - 3600000).toISOString(),
            nao_lidas: 0
        }
    ];

    const mensagensDemo = {
        1: [
            {
                id: 1,
                remetente_tipo: 'cliente',
                conteudo: 'Olá! Gostaria de confirmar o horário do atendimento.',
                criada_em: new Date(Date.now() - 1800000).toISOString()
            },
            {
                id: 2,
                remetente_tipo: 'colaborador',
                conteudo: 'Olá! Podemos confirmar para amanhã pela manhã.',
                criada_em: new Date(Date.now() - 900000).toISOString()
            }
        ],
        2: [
            {
                id: 3,
                remetente_tipo: 'cliente',
                conteudo: 'Obrigado pelo atendimento!',
                criada_em: new Date(Date.now() - 3600000).toISOString()
            }
        ]
    };

    const notificacoesDemo = [
        {
            id: 1,
            titulo: 'Nova mensagem',
            mensagem: 'Você recebeu uma mensagem de Ana Silva.',
            criada_em: new Date().toISOString(),
            lida_em: null
        },
        {
            id: 2,
            titulo: 'Pedido atualizado',
            mensagem: 'Um pedido teve seu status atualizado.',
            criada_em: new Date(Date.now() - 3600000).toISOString(),
            lida_em: new Date().toISOString()
        }
    ];

    function escapar(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caractere]);
    }

    function obterDados(resposta) {
        return resposta?.dados ?? resposta?.resultado ?? resposta;
    }

    function obterLista(resposta, propriedade) {
        const dados = obterDados(resposta);

        if (Array.isArray(dados)) return dados;
        if (Array.isArray(dados?.[propriedade])) return dados[propriedade];
        if (Array.isArray(resposta?.[propriedade])) return resposta[propriedade];

        return [];
    }

    function formatarData(data) {
        if (!data) return '';

        const valor = new Date(data);
        if (Number.isNaN(valor.getTime())) return '';

        return valor.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function exibirMensagem(container, texto, tipo = 'info') {
        if (!container) return;

        container.innerHTML = `
            <div class="mensagens-feedback ${tipo}">
                ${escapar(texto)}
            </div>
        `;
    }

    function atualizarNome(nome) {
        const sidebarNome = document.getElementById('nomeColaboradorSidebar');
        const headerNome = document.getElementById('nomeColaboradorHeader');

        if (sidebarNome) sidebarNome.textContent = nome;
        if (headerNome) headerNome.textContent = nome;
    }

    // PERFIL E SESSÃO

    async function carregarPerfil() {
        if (modoVisualizacao) {
            atualizarNome('Carlos Oliveira');
            return;
        }

        if (!painelApi?.obterSessao) {
            throw new Error('Não foi possível verificar sua sessão.');
        }

        sessao = painelApi.obterSessao();

        if (!sessao) {
            throw new Error('Sessão não encontrada.');
        }

        if (sessao.tipo && sessao.tipo !== 'colaborador') {
            throw new Error('Esta área está disponível apenas para colaboradores.');
        }

        const resposta = await painelApi.buscarPerfilColaborador();
        const dados = obterDados(resposta);
        const perfil = dados?.usuario ?? dados?.perfil ?? dados;

        atualizarNome(perfil?.nome || 'Colaborador');
    }

    // CONVERSAS

    async function carregarConversas() {
        listaConversas.innerHTML = `
            <div class="mensagens-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Carregando conversas...</p>
            </div>
        `;

        try {
            if (modoVisualizacao) {
                conversas = conversasDemo.map(item => ({ ...item }));
            } else {
                const resposta = await api.buscarConversas();
                conversas = obterLista(resposta, 'conversas');
            }

            renderizarConversas();
        } catch (erro) {
            exibirMensagem(
                listaConversas,
                erro.message || 'Não foi possível carregar as conversas.',
                'erro'
            );
        }
    }

    function renderizarConversas() {
        if (!conversas.length) {
            listaConversas.innerHTML = `
                <div class="mensagens-vazio">
                    <i class="fa-regular fa-comments"></i>
                    <p>Você ainda não possui conversas.</p>
                </div>
            `;
            return;
        }

        listaConversas.innerHTML = conversas.map(conversa => {
            const id = conversa.id ?? conversa.conversa_id;
            const nome = conversa.outro_participante ??
                conversa.cliente_nome ??
                conversa.nome_cliente ??
                conversa.nome ??
                'Cliente';

            const ultima = conversa.ultima_mensagem ??
                conversa.ultimaMensagem ??
                'Nenhuma mensagem enviada';

            const naoLidas = Number(conversa.nao_lidas ?? conversa.mensagens_nao_lidas ?? 0);

            return `
                <button type="button"
                    class="conversa-item ${Number(id) === Number(conversaAtiva?.id) ? 'ativa' : ''}"
                    data-conversa-id="${escapar(id)}">

                    <span class="conversa-avatar">
                        <i class="fa-solid fa-user"></i>
                    </span>

                    <span class="conversa-info">
                        <strong>${escapar(nome)}</strong>
                        <span>${escapar(ultima)}</span>
                    </span>

                    <span class="conversa-detalhes">
                        <small>${escapar(formatarData(conversa.atualizada_em ?? conversa.updated_at))}</small>
                        ${naoLidas > 0 ? `<span class="conversa-nao-lidas">${naoLidas}</span>` : ''}
                    </span>
                </button>
            `;
        }).join('');
    }

    async function abrirConversa(id) {
        const conversa = conversas.find(item =>
            Number(item.id ?? item.conversa_id) === Number(id)
        );

        if (!conversa) return;

        conversaAtiva = {
            ...conversa,
            id: conversa.id ?? conversa.conversa_id
        };

        if (conversaInicial) conversaInicial.hidden = true;
        if (conversaConteudo) conversaConteudo.hidden = false;
        mensagensContainer?.classList.add('conversa-aberta');
        if (nomeCliente) nomeCliente.textContent = conversa.outro_participante ?? conversa.cliente_nome ?? conversa.nome_cliente ?? 'Cliente';
        if (statusCliente) statusCliente.textContent = 'Conversa com cliente';
        if (referenciaPedido) referenciaPedido.hidden = !conversa.pedido_id;
        if (numeroPedido && conversa.pedido_id) numeroPedido.textContent = `Pedido #${conversa.pedido_id}`;
        if (linkPedido && conversa.pedido_id) linkPedido.href = `pedidos-colaborador.html?id=${encodeURIComponent(conversa.pedido_id)}`;

        renderizarConversas();

        const nome = conversa.outro_participante ??
            conversa.cliente_nome ??
            conversa.nome_cliente ??
            conversa.nome ??
            'Cliente';

        listaMensagens.innerHTML = `
            <div class="mensagens-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Carregando mensagens...</p>
            </div>
        `;

        if (nomeCliente) nomeCliente.textContent = nome;

        try {
            if (modoVisualizacao) {
                mensagens = (mensagensDemo[id] || []).map(item => ({ ...item }));
            } else {
                const resposta = await api.buscarMensagens(id);
                mensagens = obterLista(resposta, 'mensagens');
                await api.marcarMensagensComoLidas(id);
            }

            renderizarMensagens();
            campoMensagem.disabled = false;
            atualizarBotaoEnvio();
        } catch (erro) {
            exibirMensagem(
                listaMensagens,
                erro.message || 'Não foi possível carregar as mensagens.',
                'erro'
            );
        }
    }

    // MENSAGENS

    function mensagemEhMinha(item) {
        const tipo = String(item.remetente_tipo ?? item.tipo_remetente ?? '').toLowerCase();

        if (tipo) return tipo === 'colaborador';

        const remetenteId = item.remetente_id ?? item.usuario_id;
        const usuarioId = sessao?.id ?? sessao?.usuario?.id;

        return remetenteId != null &&
            usuarioId != null &&
            Number(remetenteId) === Number(usuarioId);
    }

    function renderizarMensagens() {
        if (!mensagens.length) {
            listaMensagens.innerHTML = `
                <div class="mensagens-vazio">
                    <i class="fa-regular fa-comments"></i>
                    <p>Envie uma mensagem para iniciar a conversa.</p>
                </div>
            `;
            return;
        }

        listaMensagens.innerHTML = mensagens.map(item => {
            const minha = mensagemEhMinha(item);
            const conteudo = item.conteudo ?? item.mensagem ?? item.texto ?? '';

            return `
                <article class="mensagem-item ${minha ? 'minha-mensagem' : 'outra-mensagem'}">
                    <div class="mensagem-balao">
                        <p>${escapar(conteudo)}</p>
                        <time>${escapar(formatarData(item.criada_em ?? item.created_at))}</time>
                    </div>
                </article>
            `;
        }).join('');

        listaMensagens.scrollTop = listaMensagens.scrollHeight;
    }

    function atualizarBotaoEnvio() {
        if (!btnEnviar || !campoMensagem) return;
        btnEnviar.disabled = !conversaAtiva || campoMensagem.disabled || !campoMensagem.value.trim();
    }

    async function enviarMensagem(evento) {
        evento.preventDefault();

        if (!conversaAtiva) {
            exibirMensagem(listaMensagens, 'Selecione uma conversa antes de enviar.', 'erro');
            return;
        }

        const texto = campoMensagem.value.trim();
        if (!texto) return;

        const botao = formulario.querySelector('button[type="submit"]');
        if (botao) botao.disabled = true;

        try {
            if (modoVisualizacao) {
                mensagens.push({
                    id: Date.now(),
                    remetente_tipo: 'colaborador',
                    conteudo: texto,
                    criada_em: new Date().toISOString()
                });
            } else {
                await api.enviarMensagem({
                    conversa_id: conversaAtiva.id,
                    conteudo: texto
                });

                const resposta = await api.buscarMensagens(conversaAtiva.id);
                mensagens = obterLista(resposta, 'mensagens');
            }

            campoMensagem.value = '';
            renderizarMensagens();
            atualizarBotaoEnvio();
            await carregarConversas();
        } catch (erro) {
            exibirMensagem(
                listaMensagens,
                erro.message || 'Não foi possível enviar a mensagem.',
                'erro'
            );
        } finally {
            if (botao) botao.disabled = false;
            campoMensagem.focus();
        }
    }

    // NOTIFICAÇÕES

    function atualizarContadorNotificacoes() {
        const naoLidas = notificacoes.filter(item =>
            !(item.lida ?? item.lido ?? item.lida_em)
        ).length;

        if (indicadorNotificacoes) {
            indicadorNotificacoes.textContent = naoLidas > 9 ? '9+' : naoLidas;
            indicadorNotificacoes.hidden = naoLidas === 0;
        }

        if (totalNotificacoes) {
            totalNotificacoes.textContent =
                `${naoLidas} não ${naoLidas === 1 ? 'lida' : 'lidas'}`;
        }

        if (btnMarcarTodasLidas) {
            btnMarcarTodasLidas.disabled = naoLidas === 0;
        }
    }

    function renderizarNotificacoes() {
        if (!listaNotificacoes) return;

        atualizarContadorNotificacoes();

        if (!notificacoes.length) {
            listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <i class="fa-regular fa-bell-slash"></i>
                    <p>Você não possui notificações.</p>
                </div>
            `;
            return;
        }

        listaNotificacoes.innerHTML = notificacoes.map(item => {
            const lida = Boolean(item.lida ?? item.lido ?? item.lida_em);

            return `
                <article class="notificacao-card ${lida ? 'lida' : 'nao-lida'}">
                    <div class="notificacao-icone">
                        <i class="fa-solid fa-bell"></i>
                    </div>
                    <div class="notificacao-conteudo">
                        <div class="notificacao-texto">
                            <h3>${escapar(item.titulo)}</h3>
                            <p>${escapar(item.mensagem)}</p>
                        </div>
                        <span class="notificacao-data">
                            ${escapar(formatarData(item.criada_em))}
                        </span>
                        <div class="notificacao-acoes">
                            ${!lida ? `
                                <button type="button" data-notificacao-acao="ler"
                                    data-id="${escapar(item.id)}">
                                    Marcar como lida
                                </button>
                            ` : ''}
                            <button type="button" data-notificacao-acao="excluir"
                                data-id="${escapar(item.id)}"
                                aria-label="Excluir notificação">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    }

    async function carregarNotificacoes() {
        if (!listaNotificacoes) return;

        try {
            if (modoVisualizacao) {
                notificacoes = notificacoesDemo.map(item => ({ ...item }));
            } else {
                const resposta = await painelApi.buscarNotificacoesColaborador();
                notificacoes = obterLista(resposta, 'notificacoes');
            }

            renderizarNotificacoes();
        } catch {
            listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <p>Não foi possível carregar as notificações.</p>
                </div>
            `;
        }
    }

    async function tratarAcaoNotificacao(acao, id) {
        try {
            if (modoVisualizacao) {
                notificacoes = notificacoes.map(item => {
                    if (Number(item.id) !== Number(id)) return item;

                    return {
                        ...item,
                        lida_em: new Date().toISOString()
                    };
                });

                if (acao === 'excluir') {
                    notificacoes = notificacoes.filter(item =>
                        Number(item.id) !== Number(id)
                    );
                }
            } else if (acao === 'ler') {
                await painelApi.marcarNotificacaoComoLida(id);
            } else if (acao === 'excluir') {
                await painelApi.excluirNotificacao(id);
            }

            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro ao atualizar notificação:', erro);
        }
    }

    async function marcarTodasLidas() {
        try {
            if (modoVisualizacao) {
                notificacoes = notificacoes.map(item => ({
                    ...item,
                    lida_em: item.lida_em || new Date().toISOString()
                }));
            } else {
                await painelApi.marcarTodasNotificacoesComoLidas();
            }

            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro ao marcar notificações:', erro);
        }
    }

    // MENU LATERAL

    function abrirSidebar() {
        sidebar?.classList.add('aberto');
        overlay?.classList.add('ativo');
        document.body.classList.add('sidebar-aberta');
        btnMenu?.setAttribute('aria-expanded', 'true');
    }

    function fecharSidebar() {
        sidebar?.classList.remove('aberto');
        overlay?.classList.remove('ativo');
        document.body.classList.remove('sidebar-aberta');
        btnMenu?.setAttribute('aria-expanded', 'false');
    }

    window.addEventListener('resize', () => {
        if (window.innerWidth > 991) {
            fecharSidebar();
        }
    });

    btnMenu?.addEventListener('click', abrirSidebar);
    btnFecharSidebar?.addEventListener('click', fecharSidebar);
    overlay?.addEventListener('click', fecharSidebar);

    // EVENTOS

    listaConversas?.addEventListener('click', evento => {
        const botao = evento.target.closest('[data-conversa-id]');
        if (botao) abrirConversa(botao.dataset.conversaId);
    });

    formulario?.addEventListener('submit', enviarMensagem);
    campoMensagem?.addEventListener('input', atualizarBotaoEnvio);
    campoMensagem?.addEventListener('keydown', evento => {
        if (evento.key === 'Enter' && !evento.shiftKey) {
            evento.preventDefault();
            formulario?.requestSubmit();
        }
    });

    btnNotificacoes?.addEventListener('click', evento => {
        evento.stopPropagation();

        if (!painelNotificacoes) return;

        painelNotificacoes.hidden = !painelNotificacoes.hidden;
        btnNotificacoes.setAttribute(
            'aria-expanded',
            String(!painelNotificacoes.hidden)
        );
    });

    listaNotificacoes?.addEventListener('click', evento => {
        const botao = evento.target.closest('[data-notificacao-acao]');
        if (!botao) return;

        tratarAcaoNotificacao(
            botao.dataset.notificacaoAcao,
            botao.dataset.id
        );
    });

    btnMarcarTodasLidas?.addEventListener('click', marcarTodasLidas);

    document.addEventListener('click', evento => {
        if (
            painelNotificacoes &&
            !evento.target.closest('.notificacoes-wrapper') &&
            !painelNotificacoes.hidden
        ) {
            painelNotificacoes.hidden = true;
            btnNotificacoes?.setAttribute('aria-expanded', 'false');
        }
    });

    document.addEventListener('keydown', evento => {
        if (evento.key === 'Escape') {
            fecharSidebar();

            if (painelNotificacoes) {
                painelNotificacoes.hidden = true;
                btnNotificacoes?.setAttribute('aria-expanded', 'false');
            }
        }
    });

    btnSair?.addEventListener('click', () => {
        if (!modoVisualizacao) painelApi?.encerrarSessao();
        window.location.href = 'login.html';
    });

    // INICIALIZAÇÃO

    async function iniciar() {
        if (!modoVisualizacao && (!api || !painelApi)) {
            exibirMensagem(listaConversas, 'Os módulos da página não foram carregados.', 'erro');
            return;
        }

        try {
            await carregarPerfil();

            if (campoMensagem) campoMensagem.disabled = true;

            await carregarConversas();
            await carregarNotificacoes();
        } catch (erro) {
            exibirMensagem(
                listaConversas,
                erro.message || 'Não foi possível carregar a página.',
                'erro'
            );

            if (!modoVisualizacao) {
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            }
        }
    }

    iniciar();
});
