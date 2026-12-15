
/* =====================================================
   STORAPP — VISUALIZAÇÃO DO PERFIL DO CLIENTE
===================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==================================================
    // ELEMENTOS
    // ==================================================

    const api = window.perfilClienteFetch;
    const painelApi = window.painelClienteFetch;

    const parametros = new URLSearchParams(window.location.search);
    const modoVisualizacao = parametros.get('visualizar') === '1';

    const formulario = document.getElementById('formPerfil');

    const campoNome = document.getElementById('nome');
    const campoEmail = document.getElementById('email');
    const campoTelefone = document.getElementById('telefone');

    const nomeResumo = document.getElementById('nomeResumoPerfil');
    const emailResumo = document.getElementById('emailResumoPerfil');
    const telefoneResumo = document.getElementById('telefoneResumoPerfil');

    const nomeHeader = document.getElementById('nomeClienteHeader');
    const nomeSidebar = document.getElementById('nomeClienteSidebar');

    const mensagemFeedback = document.getElementById('mensagemFeedback');

    const erroNome = document.getElementById('erroNome');
    const erroTelefone = document.getElementById('erroTelefone');

    const btnSalvar = document.getElementById('btnSalvarPerfil');
    const btnCancelar = document.getElementById('btnCancelarEdicao');

    const sidebar = document.getElementById('sidebar');
    const btnMenuMobile = document.getElementById('btnMenuMobile');

    const btnNotificacoes = document.getElementById('btnNotificacoes');
    const painelNotificacoes = document.getElementById('painelNotificacoes');
    const indicadorNotificacoes = document.getElementById('indicadorNotificacoes');
    const totalNotificacoes = document.getElementById('totalNotificacoes');
    const btnMarcarTodasLidas = document.getElementById('btnMarcarTodasLidas');
    const listaNotificacoes = document.getElementById('listaNotificacoes');

    if (!formulario) {
        console.error('Formulário de perfil não encontrado.');
        return;
    }

    // ==================================================
    // ESTADO
    // ==================================================

    let dadosOriginais = {
        nome: '',
        email: '',
        telefone: ''
    };

    let notificacoes = [];

    // ==================================================
    // DADOS DE VISUALIZAÇÃO
    // ==================================================

    const perfilDemonstracao = {
        id: 1,
        nome: 'Mariana Oliveira',
        email: 'mariana@email.com',
        telefone: '11987654321',
        tipo: 'cliente'
    };

    const notificacoesDemonstracao = [
        {
            id: 1,
            titulo: 'Pedido atualizado',
            mensagem: 'Seu pedido foi aceito pelo profissional.',
            criada_em: new Date().toISOString(),
            lida_em: null
        },
        {
            id: 2,
            titulo: 'Nova mensagem',
            mensagem: 'Você recebeu uma nova mensagem.',
            criada_em: new Date().toISOString(),
            lida_em: null
        }
    ];

    // ==================================================
    // UTILITÁRIOS
    // ==================================================

    function obterUsuario(resposta) {
        return (
            resposta?.usuario ||
            resposta?.dados?.usuario ||
            resposta?.dados ||
            resposta?.perfil ||
            resposta
        );
    }

    function formatarTelefone(telefone) {
        const numeros = String(telefone || '').replace(/\D/g, '');

        if (numeros.length === 11) {
            return numeros.replace(
                /^(\d{2})(\d{5})(\d{4})$/,
                '($1) $2-$3'
            );
        }

        if (numeros.length === 10) {
            return numeros.replace(
                /^(\d{2})(\d{4})(\d{4})$/,
                '($1) $2-$3'
            );
        }

        return telefone || 'Não informado';
    }

    function exibirFeedback(mensagem, tipo) {
        if (!mensagemFeedback) return;

        mensagemFeedback.textContent = mensagem;
        mensagemFeedback.className = `perfil-feedback ${tipo}`;
        mensagemFeedback.hidden = false;
    }

    function ocultarFeedback() {
        if (!mensagemFeedback) return;

        mensagemFeedback.hidden = true;
        mensagemFeedback.textContent = '';
        mensagemFeedback.className = 'perfil-feedback';
    }

    function limparErros() {
        if (erroNome) erroNome.textContent = '';
        if (erroTelefone) erroTelefone.textContent = '';

        campoNome?.classList.remove('campo-invalido');
        campoTelefone?.classList.remove('campo-invalido');
    }

    function definirCarregamento(carregando) {
        if (!btnSalvar) return;

        btnSalvar.disabled = carregando;
        btnSalvar.textContent = carregando
            ? 'Salvando...'
            : 'Salvar alterações';
    }

    // ==================================================
    // PREENCHER PERFIL
    // ==================================================

    function preencherPerfil(usuario) {
        const nome = usuario?.nome || '';
        const email = usuario?.email || '';
        const telefone = usuario?.telefone || '';

        campoNome.value = nome;
        campoEmail.value = email;
        campoTelefone.value = telefone;

        if (nomeResumo) {
            nomeResumo.textContent = nome || 'Nome não informado';
        }

        if (emailResumo) {
            emailResumo.textContent = email || 'E-mail não informado';
        }

        if (telefoneResumo) {
            telefoneResumo.textContent = formatarTelefone(telefone);
        }

        if (nomeHeader) {
            nomeHeader.textContent = nome || 'Cliente';
        }

        if (nomeSidebar) {
            nomeSidebar.textContent = nome || 'Cliente';
        }

        dadosOriginais = {
            nome,
            email,
            telefone
        };
    }

    // ==================================================
    // CARREGAR PERFIL
    // ==================================================

    async function carregarPerfil() {
        if (modoVisualizacao) {
            preencherPerfil(perfilDemonstracao);
            return;
        }

        try {
            if (!painelApi?.obterSessao) {
                throw new Error('Não foi possível verificar sua sessão.');
            }

            const sessao = painelApi.obterSessao();

            if (sessao?.tipo && sessao.tipo !== 'cliente') {
                window.location.href = 'home.html';
                return;
            }

            const resposta = await api.buscarPerfil();
            const usuario = obterUsuario(resposta);

            if (!usuario?.nome || !usuario?.email) {
                throw new Error('Não foi possível carregar os dados do perfil.');
            }

            preencherPerfil(usuario);

        } catch (erro) {
            exibirFeedback(
                erro.message || 'Não foi possível carregar seu perfil.',
                'erro'
            );

            if (
                erro.message?.toLowerCase().includes('sessão') ||
                erro.message?.toLowerCase().includes('login')
            ) {
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1800);
            }
        }
    }

    // ==================================================
    // VALIDAÇÃO
    // ==================================================

    function validarFormulario() {
        limparErros();

        let valido = true;

        const nome = campoNome.value.trim();
        const telefone = campoTelefone.value.trim();

        if (nome.length < 3 || nome.length > 150) {
            if (erroNome) {
                erroNome.textContent =
                    'Informe um nome entre 3 e 150 caracteres.';
            }

            campoNome.classList.add('campo-invalido');
            valido = false;
        }

        if (telefone) {
            const numeros = telefone.replace(/\D/g, '');

            if (numeros.length !== 10 && numeros.length !== 11) {
                if (erroTelefone) {
                    erroTelefone.textContent =
                        'Informe um telefone válido com DDD.';
                }

                campoTelefone.classList.add('campo-invalido');
                valido = false;
            }
        }

        return valido;
    }

    // ==================================================
    // SALVAR PERFIL
    // ==================================================

    async function salvarPerfil(evento) {
        evento.preventDefault();

        ocultarFeedback();

        if (!validarFormulario()) return;

        const dados = {
            nome: campoNome.value.trim(),
            telefone: campoTelefone.value.trim()
        };

        if (modoVisualizacao) {
            preencherPerfil({
                ...perfilDemonstracao,
                ...dados
            });

            exibirFeedback(
                'Alterações simuladas com sucesso. Nenhum dado foi enviado ao servidor.',
                'sucesso'
            );

            return;
        }

        try {
            definirCarregamento(true);

            const resposta = await api.atualizarPerfil(dados);
            const usuarioAtualizado = obterUsuario(resposta);

            preencherPerfil({
                ...dadosOriginais,
                ...usuarioAtualizado,
                ...dados
            });

            exibirFeedback(
                resposta?.mensagem || 'Perfil atualizado com sucesso!',
                'sucesso'
            );

        } catch (erro) {
            exibirFeedback(
                erro.message || 'Não foi possível atualizar seu perfil.',
                'erro'
            );

        } finally {
            definirCarregamento(false);
        }
    }

    // ==================================================
    // CANCELAR EDIÇÃO
    // ==================================================

    function cancelarEdicao() {
        campoNome.value = dadosOriginais.nome;
        campoEmail.value = dadosOriginais.email;
        campoTelefone.value = dadosOriginais.telefone;

        limparErros();
        ocultarFeedback();
    }

    // ==================================================
    // NOTIFICAÇÕES
    // ==================================================

    function atualizarIndicadorNotificacoes() {
        const naoLidas = notificacoes.filter(
            notificacao => !notificacao.lida_em
        ).length;

        if (indicadorNotificacoes) {
            indicadorNotificacoes.hidden = naoLidas === 0;
            indicadorNotificacoes.textContent =
                naoLidas > 9 ? '9+' : String(naoLidas);
        }

        if (totalNotificacoes) {
            totalNotificacoes.textContent = String(naoLidas);
        }
    }

    function renderizarNotificacoes() {
        if (!listaNotificacoes) return;

        if (notificacoes.length === 0) {
            listaNotificacoes.innerHTML = `
                <p class="notificacoes-vazias">
                    Você não possui notificações.
                </p>
            `;

            atualizarIndicadorNotificacoes();
            return;
        }

        listaNotificacoes.innerHTML = notificacoes.map(notificacao => `
            <article class="notificacao-item ${notificacao.lida_em ? 'lida' : 'nao-lida'}">
                <div class="notificacao-conteudo">
                    <strong>${escaparHTML(notificacao.titulo)}</strong>
                    <p>${escaparHTML(notificacao.mensagem)}</p>
                </div>
            </article>
        `).join('');

        atualizarIndicadorNotificacoes();
    }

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

    async function carregarNotificacoes() {
        if (modoVisualizacao) {
            notificacoes = [...notificacoesDemonstracao];
            renderizarNotificacoes();
            return;
        }

        try {
            const resposta = await painelApi.buscarNotificacoesCliente();

            notificacoes = Array.isArray(resposta)
                ? resposta
                : resposta?.dados || resposta?.notificacoes || [];

            renderizarNotificacoes();

        } catch (erro) {
            console.error('Erro ao carregar notificações:', erro);
        }
    }

    async function marcarTodasComoLidas() {
        const naoLidas = notificacoes.some(
            notificacao => !notificacao.lida_em
        );

        if (!naoLidas) return;

        if (!modoVisualizacao) {
            try {
                await painelApi.marcarTodasNotificacoesComoLidas();
            } catch (erro) {
                exibirFeedback(
                    erro.message || 'Não foi possível atualizar as notificações.',
                    'erro'
                );
                return;
            }
        }

        const agora = new Date().toISOString();

        notificacoes = notificacoes.map(notificacao => ({
            ...notificacao,
            lida_em: notificacao.lida_em || agora
        }));

        renderizarNotificacoes();
    }

    function configurarNotificacoes() {
        if (!btnNotificacoes || !painelNotificacoes) return;

        painelNotificacoes.hidden = true;

        btnNotificacoes.addEventListener('click', evento => {
            evento.stopPropagation();

            painelNotificacoes.hidden = !painelNotificacoes.hidden;
        });

        painelNotificacoes.addEventListener('click', evento => {
            evento.stopPropagation();
        });

        document.addEventListener('click', evento => {
            if (
                !painelNotificacoes.contains(evento.target) &&
                !btnNotificacoes.contains(evento.target)
            ) {
                painelNotificacoes.hidden = true;
            }
        });

        btnMarcarTodasLidas?.addEventListener(
            'click',
            marcarTodasComoLidas
        );

        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                painelNotificacoes.hidden = true;
            }
        });
    }

    // ==================================================
    // MENU MOBILE
    // ==================================================

    function configurarMenuMobile() {
        if (!sidebar || !btnMenuMobile) return;

        btnMenuMobile.addEventListener('click', evento => {
            evento.stopPropagation();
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

        sidebar.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                sidebar.classList.remove('aberto');
            });
        });

        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                sidebar.classList.remove('aberto');
            }
        });
    }

    // ==================================================
    // ENCERRAR SESSÃO
    // ==================================================

    function configurarLogout() {
        const btnSair = document.querySelector('.btn-sair');

        if (!btnSair) return;

        btnSair.addEventListener('click', () => {
            if (modoVisualizacao) {
                window.location.href = 'home.html';
                return;
            }

            painelApi?.encerrarSessao?.();
            window.location.href = 'login.html';
        });
    }

    // ==================================================
    // EVENTOS
    // ==================================================

    formulario.addEventListener('submit', salvarPerfil);

    btnCancelar?.addEventListener('click', cancelarEdicao);

    campoNome?.addEventListener('input', () => {
        if (erroNome) erroNome.textContent = '';
        campoNome.classList.remove('campo-invalido');
        ocultarFeedback();
    });

    campoTelefone?.addEventListener('input', () => {
        if (erroTelefone) erroTelefone.textContent = '';
        campoTelefone.classList.remove('campo-invalido');
        ocultarFeedback();
    });

    // ==================================================
    // INICIALIZAÇÃO
    // ==================================================

    configurarMenuMobile();
    configurarNotificacoes();
    configurarLogout();

    carregarPerfil();
    carregarNotificacoes();

});
