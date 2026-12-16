
document.addEventListener('DOMContentLoaded', () => {
    const api = window.mensagensFetch;
    const painelApi = window.painelClienteFetch;
    const modoVisualizacao = new URLSearchParams(window.location.search).get('visualizar') === '1';
    const $ = id => document.getElementById(id);

    const elementos = {
        nomeSidebar: $('nomeClienteSidebar'),
        nomeHeader: $('nomeClienteHeader'),
        totalConversas: $('totalConversas'),
        pesquisar: $('pesquisarConversa'),
        listaConversas: $('listaConversas'),
        conversaInicial: $('conversaInicial'),
        conversaConteudo: $('conversaConteudo'),
        nomeProfissional: $('nomeProfissional'),
        statusProfissional: $('statusProfissional'),
        avatarProfissional: $('avatarProfissional'),
        referenciaPedido: $('referenciaPedido'),
        numeroPedido: $('numeroPedido'),
        linkPedido: $('linkPedido'),
        listaMensagens: $('listaMensagens'),
        formMensagem: $('formMensagem'),
        campoMensagem: $('campoMensagem'),
        contadorCaracteres: $('contadorCaracteres'),
        btnEnviar: $('btnEnviarMensagem'),
        btnInfo: $('btnInfoConversa'),
        btnSair: $('btnSair'),
        btnNotificacoes: $('btnNotificacoes'),
        painelNotificacoes: $('painelNotificacoes'),
        indicadorNotificacoes: $('indicadorNotificacoes'),
        totalNotificacoes: $('totalNotificacoes'),
        btnMarcarTodasLidas: $('btnMarcarTodasLidas'),
        listaNotificacoes: $('listaNotificacoes')
    };

    let conversas = [];
    let mensagens = [];
    let notificacoes = [];
    let conversaAtual = null;
    let filtroAtual = 'todas';
    let enviando = false;
    let usuarioId = null;
    let requisicaoConversa = 0;

    const conversasDemo = [
        {
            id: 1,
            pedido_id: 101,
            cliente_id: 1,
            colaborador_id: 2,
            meu_tipo: 'cliente',
            outro_participante: 'Carlos Oliveira',
            ultima_mensagem: 'Olá! Podemos combinar os detalhes do atendimento.',
            ultima_mensagem_remetente_id: 2,
            ultima_mensagem_em: new Date().toISOString(),
            atualizada_em: new Date().toISOString(),
            mensagens_nao_lidas: 1
        },
        {
            id: 2,
            pedido_id: 102,
            cliente_id: 1,
            colaborador_id: 3,
            meu_tipo: 'cliente',
            outro_participante: 'Mariana Costa',
            ultima_mensagem: 'Obrigado pelo contato!',
            ultima_mensagem_remetente_id: 3,
            ultima_mensagem_em: new Date(Date.now() - 86400000).toISOString(),
            atualizada_em: new Date(Date.now() - 86400000).toISOString(),
            mensagens_nao_lidas: 0
        }
    ];

    const mensagensDemo = {
        1: [
            {
                id: 1,
                conversa_id: 1,
                remetente_id: 2,
                conteudo: 'Olá! Recebi sua solicitação de atendimento.',
                criada_em: new Date(Date.now() - 3600000).toISOString()
            },
            {
                id: 2,
                conversa_id: 1,
                remetente_id: 1,
                conteudo: 'Olá! Gostaria de saber mais sobre o atendimento.',
                criada_em: new Date(Date.now() - 1800000).toISOString()
            },
            {
                id: 3,
                conversa_id: 1,
                remetente_id: 2,
                conteudo: 'Olá! Podemos combinar os detalhes do atendimento.',
                criada_em: new Date().toISOString()
            }
        ],
        2: [
            {
                id: 4,
                conversa_id: 2,
                remetente_id: 3,
                conteudo: 'Obrigado pelo contato!',
                criada_em: new Date(Date.now() - 86400000).toISOString()
            }
        ]
    };

    const notificacoesDemo = [
        {
            id: 1,
            titulo: 'Pedido atualizado',
            mensagem: 'Seu pedido teve uma atualização.',
            criada_em: new Date().toISOString(),
            lida_em: null
        },
        {
            id: 2,
            titulo: 'Bem-vindo ao StorAPP',
            mensagem: 'Acompanhe seus atendimentos pela plataforma.',
            criada_em: new Date(Date.now() - 3600000).toISOString(),
            lida_em: new Date().toISOString()
        }
    ];

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caractere]);
    }

    function extrairLista(resposta, chaves = []) {
        if (Array.isArray(resposta)) return resposta;

        const dados = resposta?.dados ?? resposta?.data ?? resposta;

        if (Array.isArray(dados)) return dados;

        for (const chave of chaves) {
            if (Array.isArray(dados?.[chave])) return dados[chave];
        }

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

    function obterIdConversa(conversa) {
        return Number(conversa?.id);
    }

    function obterNomeProfissional(conversa) {
        return conversa?.outro_participante || 'Profissional';
    }

    function obterUltimaMensagem(conversa) {
        return conversa?.ultima_mensagem || 'Nenhuma mensagem ainda.';
    }

    function obterNaoLidas(conversa) {
        return Number(conversa?.mensagens_nao_lidas || 0);
    }

    function obterIdPedido(conversa) {
        return conversa?.pedido_id;
    }

    function atualizarNomeCliente(nome) {
        if (elementos.nomeSidebar) elementos.nomeSidebar.textContent = nome;
        if (elementos.nomeHeader) elementos.nomeHeader.textContent = nome;
    }

    async function carregarPerfil() {
        if (modoVisualizacao) {
            usuarioId = 1;
            atualizarNomeCliente('Cliente demonstração');
            return;
        }

        if (!painelApi?.obterSessao) {
            throw new Error('Não foi possível verificar sua sessão.');
        }

        const sessao = painelApi.obterSessao();

        if (!sessao) throw new Error('Sessão não encontrada.');

        if (sessao.tipo && sessao.tipo !== 'cliente') {
            throw new Error('Esta área está disponível apenas para clientes.');
        }

        usuarioId = Number(sessao.id ?? sessao.usuario?.id);

        if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
            throw new Error('Não foi possível identificar o usuário autenticado.');
        }

        const resposta = await painelApi.buscarPerfilCliente();
        const perfil = resposta?.usuario ||
            resposta?.dados?.usuario ||
            resposta?.dados ||
            resposta?.perfil ||
            resposta;

        atualizarNomeCliente(perfil?.nome || 'Cliente');
    }

    function mostrarErroLista(mensagem) {
        elementos.listaConversas.innerHTML = `
            <div class="conversas-vazio">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>${escaparHTML(mensagem)}</p>
                <button type="button" class="btn-tentar-conversas" id="btnTentarConversas">
                    Tentar novamente
                </button>
            </div>
        `;

        $('btnTentarConversas')?.addEventListener('click', carregarConversas);
    }

    async function carregarConversas() {
        elementos.listaConversas.innerHTML = `
            <div class="conversas-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Carregando conversas...</p>
            </div>
        `;

        try {
            if (modoVisualizacao) {
                conversas = conversasDemo.map(item => ({ ...item }));
            } else {
                const resposta = await api.buscarConversas();
                conversas = extrairLista(resposta);
            }

            renderizarConversas();
        } catch (erro) {
            mostrarErroLista(erro.message || 'Não foi possível carregar as conversas.');
        }
    }

    function renderizarConversas() {
        const pesquisa = elementos.pesquisar.value.trim().toLowerCase();

        const filtradas = conversas.filter(conversa => {
            const nome = obterNomeProfissional(conversa).toLowerCase();
            const mensagem = String(obterUltimaMensagem(conversa)).toLowerCase();

            const correspondePesquisa = nome.includes(pesquisa) || mensagem.includes(pesquisa);
            const correspondeFiltro = filtroAtual === 'todas' || obterNaoLidas(conversa) > 0;

            return correspondePesquisa && correspondeFiltro;
        });

        elementos.totalConversas.textContent =
            `${conversas.length} ${conversas.length === 1 ? 'conversa' : 'conversas'}`;

        if (!filtradas.length) {
            elementos.listaConversas.innerHTML = `
                <div class="conversas-vazio">
                    <i class="fa-regular fa-comments"></i>
                    <p>${pesquisa || filtroAtual !== 'todas'
                        ? 'Nenhuma conversa encontrada.'
                        : 'Você ainda não possui conversas.'}</p>
                </div>
            `;
            return;
        }

        elementos.listaConversas.innerHTML = filtradas.map(conversa => {
            const id = obterIdConversa(conversa);
            const nome = obterNomeProfissional(conversa);
            const naoLidas = obterNaoLidas(conversa);
            const selecionada = obterIdConversa(conversaAtual) === id;

            return `
                <button type="button"
                    class="conversa-item ${selecionada ? 'active' : ''}"
                    data-conversa-id="${escaparHTML(id)}"
                    aria-pressed="${selecionada}">
                    <span class="conversa-item-avatar">
                        <i class="fa-solid fa-user"></i>
                    </span>
                    <span class="conversa-item-conteudo">
                        <span class="conversa-item-topo">
                            <strong>${escaparHTML(nome)}</strong>
                            <small>${escaparHTML(formatarData(conversa.atualizada_em))}</small>
                        </span>
                        <span class="conversa-item-mensagem">
                            ${escaparHTML(obterUltimaMensagem(conversa))}
                        </span>
                    </span>
                    ${naoLidas > 0
                        ? `<span class="conversa-nao-lidas">${naoLidas > 9 ? '9+' : naoLidas}</span>`
                        : ''}
                </button>
            `;
        }).join('');
    }

    async function abrirConversa(id) {
        const conversa = conversas.find(item => obterIdConversa(item) === Number(id));

        if (!conversa) return;

        const requisicaoAtual = ++requisicaoConversa;

        conversaAtual = conversa;
        elementos.conversaInicial.style.display = 'none';
        elementos.conversaConteudo.style.display = 'flex';
        elementos.nomeProfissional.textContent = obterNomeProfissional(conversa);
        elementos.statusProfissional.textContent = 'Conversa com profissional';

        const idPedido = obterIdPedido(conversa);

        if (idPedido) {
            elementos.referenciaPedido.style.display = 'flex';
            elementos.numeroPedido.textContent = `Pedido #${idPedido}`;
            elementos.linkPedido.href = `pedidos.html?id=${encodeURIComponent(idPedido)}`;
        } else {
            elementos.referenciaPedido.style.display = 'none';
        }

        renderizarConversas();

        elementos.listaMensagens.innerHTML = `
            <div class="mensagens-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Carregando mensagens...</p>
            </div>
        `;

        try {
            if (modoVisualizacao) {
                mensagens = (mensagensDemo[id] || []).map(item => ({ ...item }));
            } else {
                const resposta = await api.buscarMensagens(id);
                mensagens = extrairLista(resposta);
            }

            if (requisicaoAtual !== requisicaoConversa) return;

            renderizarMensagens();
            await marcarComoLidas(id);
        } catch (erro) {
            if (requisicaoAtual !== requisicaoConversa) return;

            elementos.listaMensagens.innerHTML = `
                <div class="mensagens-vazio">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <p>${escaparHTML(erro.message || 'Não foi possível carregar as mensagens.')}</p>
                </div>
            `;
        }

        if (requisicaoAtual === requisicaoConversa) {
            elementos.campoMensagem.focus();
        }
    }

    function renderizarMensagens() {
        if (!mensagens.length) {
            elementos.listaMensagens.innerHTML = `
                <div class="mensagens-vazio">
                    <i class="fa-regular fa-comments"></i>
                    <p>Esta conversa ainda não possui mensagens.</p>
                    <span>Envie uma mensagem para iniciar o atendimento.</span>
                </div>
            `;
            return;
        }

        elementos.listaMensagens.innerHTML = mensagens.map(mensagem => {
            const minha = Number(mensagem.remetente_id) === usuarioId;
            const data = mensagem.criada_em;

            return `
                <article class="mensagem-item ${minha ? 'minha-mensagem' : 'mensagem-recebida'}">
                    <div class="mensagem-balao">
                        <p>${escaparHTML(mensagem.conteudo).replace(/\n/g, '<br>')}</p>
                        <time>${escaparHTML(formatarData(data))}</time>
                    </div>
                </article>
            `;
        }).join('');

        elementos.listaMensagens.scrollTop = elementos.listaMensagens.scrollHeight;
    }

    async function marcarComoLidas(id) {
        const conversa = conversas.find(item => obterIdConversa(item) === Number(id));

        if (!conversa || obterNaoLidas(conversa) === 0) return;

        try {
            if (!modoVisualizacao) {
                await api.marcarMensagensComoLidas(id);
            }

            conversa.mensagens_nao_lidas = 0;
            renderizarConversas();
        } catch (erro) {
            console.error('Erro ao marcar mensagens como lidas:', erro);
        }
    }

    function atualizarBotaoEnvio() {
        const texto = elementos.campoMensagem.value.trim();

        elementos.contadorCaracteres.textContent =
            `${elementos.campoMensagem.value.length}/5000`;

        elementos.btnEnviar.disabled =
            !texto || texto.length > 5000 || enviando || !conversaAtual;
    }

    async function enviarMensagem(evento) {
        evento.preventDefault();

        const conteudo = elementos.campoMensagem.value.trim();

        if (!conteudo || conteudo.length > 5000 || !conversaAtual || enviando) return;

        const id = obterIdConversa(conversaAtual);

        enviando = true;
        atualizarBotaoEnvio();
        elementos.btnEnviar.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

        try {
            if (modoVisualizacao) {
                const novaMensagem = {
                    id: Date.now(),
                    conversa_id: id,
                    remetente_id: usuarioId,
                    conteudo,
                    criada_em: new Date().toISOString()
                };

                mensagens.push(novaMensagem);
                mensagensDemo[id] = [...mensagens];
            } else {
                await api.enviarMensagem({
                    conversa_id: id,
                    conteudo
                });

                const resposta = await api.buscarMensagens(id);
                mensagens = extrairLista(resposta);
            }

            elementos.campoMensagem.value = '';
            renderizarMensagens();

            const conversa = conversas.find(item => obterIdConversa(item) === id);

            if (conversa) {
                conversa.ultima_mensagem = conteudo;
                conversa.ultima_mensagem_remetente_id = usuarioId;
                conversa.ultima_mensagem_em = new Date().toISOString();
                conversa.atualizada_em = conversa.ultima_mensagem_em;
                conversa.mensagens_nao_lidas = 0;
            }

            renderizarConversas();
        } catch (erro) {
            alert(erro.message || 'Não foi possível enviar a mensagem.');
        } finally {
            enviando = false;
            elementos.btnEnviar.innerHTML = '<i class="fa-solid fa-paper-plane"></i>';
            atualizarBotaoEnvio();
            elementos.campoMensagem.focus();
        }
    }

    function mostrarInformacoesConversa() {
        if (!conversaAtual) return;

        const idPedido = obterIdPedido(conversaAtual);

        alert([
            `Profissional: ${obterNomeProfissional(conversaAtual)}`,
            idPedido ? `Pedido: #${idPedido}` : 'Sem pedido relacionado',
            `Conversa: #${obterIdConversa(conversaAtual)}`
        ].join('\n'));
    }

    elementos.pesquisar.addEventListener('input', renderizarConversas);

    document.querySelectorAll('.filtro-conversa').forEach(botao => {
        botao.addEventListener('click', () => {
            filtroAtual = botao.dataset.filtro;

            document.querySelectorAll('.filtro-conversa').forEach(item => {
                const ativo = item === botao;
                item.classList.toggle('active', ativo);
                item.setAttribute('aria-pressed', String(ativo));
            });

            renderizarConversas();
        });
    });

    elementos.listaConversas.addEventListener('click', evento => {
        const botao = evento.target.closest('[data-conversa-id]');
        if (botao) abrirConversa(Number(botao.dataset.conversaId));
    });

    elementos.formMensagem.addEventListener('submit', enviarMensagem);
    elementos.campoMensagem.addEventListener('input', atualizarBotaoEnvio);

    elementos.campoMensagem.addEventListener('keydown', evento => {
        if (evento.key === 'Enter' && !evento.shiftKey) {
            evento.preventDefault();
            elementos.formMensagem.requestSubmit();
        }
    });

    elementos.btnInfo.addEventListener('click', mostrarInformacoesConversa);

    function atualizarContadorNotificacoes() {
        const naoLidas = notificacoes.filter(item => !item.lida_em).length;

        elementos.indicadorNotificacoes.textContent = naoLidas > 9 ? '9+' : naoLidas;
        elementos.indicadorNotificacoes.hidden = naoLidas === 0;
        elementos.totalNotificacoes.textContent =
            `${naoLidas} não ${naoLidas === 1 ? 'lida' : 'lidas'}`;
        elementos.btnMarcarTodasLidas.disabled = naoLidas === 0;
    }

    function renderizarNotificacoes() {
        atualizarContadorNotificacoes();

        if (!notificacoes.length) {
            elementos.listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <i class="fa-regular fa-bell-slash"></i>
                    <p>Você não possui notificações.</p>
                </div>
            `;
            return;
        }

        elementos.listaNotificacoes.innerHTML = notificacoes.map(item => {
            const lida = Boolean(item.lida_em);

            return `
                <article class="notificacao-card ${lida ? 'lida' : 'nao-lida'}">
                    <div class="notificacao-icone">
                        <i class="fa-solid fa-bell"></i>
                    </div>
                    <div class="notificacao-conteudo">
                        <div class="notificacao-texto">
                            <h3>${escaparHTML(item.titulo)}</h3>
                            <p>${escaparHTML(item.mensagem)}</p>
                        </div>
                        <span class="notificacao-data">${escaparHTML(formatarData(item.criada_em))}</span>
                        <div class="notificacao-acoes">
                            ${!lida ? `
                                <button type="button" class="btn-notificacao-lida"
                                    data-acao-notificacao="lida" data-id="${escaparHTML(item.id)}">
                                    Marcar como lida
                                </button>
                            ` : '<span></span>'}
                            <button type="button" class="btn-notificacao-excluir"
                                data-acao-notificacao="excluir" data-id="${escaparHTML(item.id)}"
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
        try {
            if (modoVisualizacao) {
                notificacoes = notificacoesDemo.map(item => ({ ...item }));
            } else {
                const resposta = await painelApi.buscarNotificacoesCliente();
                notificacoes = extrairLista(resposta, ['notificacoes']);
            }

            renderizarNotificacoes();
        } catch (erro) {
            elementos.listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <p>Não foi possível carregar as notificações.</p>
                </div>
            `;
        }
    }

    async function alterarNotificacao(id, acao) {
        try {
            if (modoVisualizacao) {
                if (acao === 'lida') {
                    notificacoes = notificacoes.map(item =>
                        Number(item.id) === id
                            ? { ...item, lida_em: new Date().toISOString() }
                            : item
                    );
                } else {
                    notificacoes = notificacoes.filter(item => Number(item.id) !== id);
                }
            } else if (acao === 'lida') {
                await painelApi.marcarNotificacaoComoLida(id);
            } else {
                await painelApi.excluirNotificacao(id);
            }

            await carregarNotificacoes();
        } catch (erro) {
            alert(erro.message || 'Não foi possível atualizar a notificação.');
        }
    }

    async function marcarTodasNotificacoes() {
        try {
            if (modoVisualizacao) {
                notificacoes = notificacoes.map(item => ({
                    ...item,
                    lida_em: item.lida_em || new Date().toISOString()
                }));
            } else {
                await painelApi.marcarTodasNotificacoesComoLidas();
            }

            await carregarNotificacoes();
        } catch (erro) {
            alert(erro.message || 'Não foi possível atualizar as notificações.');
        }
    }

    elementos.btnNotificacoes.addEventListener('click', evento => {
        evento.stopPropagation();

        const aberto = !elementos.painelNotificacoes.hidden;
        elementos.painelNotificacoes.hidden = aberto;
        elementos.btnNotificacoes.setAttribute('aria-expanded', String(!aberto));
    });

    elementos.painelNotificacoes.addEventListener('click', evento => {
        const botao = evento.target.closest('[data-acao-notificacao]');
        if (botao) {
            alterarNotificacao(Number(botao.dataset.id), botao.dataset.acaoNotificacao);
        }
    });

    elementos.btnMarcarTodasLidas.addEventListener('click', marcarTodasNotificacoes);

    document.addEventListener('click', evento => {
        if (
            !evento.target.closest('.notificacoes-wrapper') &&
            !elementos.painelNotificacoes.hidden
        ) {
            elementos.painelNotificacoes.hidden = true;
            elementos.btnNotificacoes.setAttribute('aria-expanded', 'false');
        }
    });

    elementos.btnSair.addEventListener('click', () => {
        if (!modoVisualizacao) painelApi?.encerrarSessao?.();
        window.location.href = 'login.html';
    });

    async function iniciar() {
        try {
            if (!modoVisualizacao && (!api || !painelApi)) {
                throw new Error('Os módulos necessários não foram carregados.');
            }

            await carregarPerfil();
            await carregarConversas();
            await carregarNotificacoes();
        } catch (erro) {
            elementos.listaConversas.innerHTML = `
                <div class="conversas-vazio">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <p>${escaparHTML(erro.message || 'Não foi possível iniciar as mensagens.')}</p>
                </div>
            `;

            if (!modoVisualizacao) {
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            }
        }
    }

    atualizarBotaoEnvio();
    iniciar();
});
