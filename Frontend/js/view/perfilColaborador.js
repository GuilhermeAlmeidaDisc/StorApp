
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const api = window.perfilColaboradorFetch;
    const painelApi = window.painelColaboradorFetch;
    const modoVisualizacao = new URLSearchParams(window.location.search).get('visualizar') === '1';
    const $ = id => document.getElementById(id);

    const elementos = {
        formulario: $('formPerfil'),
        nome: $('nome'),
        email: $('email'),
        telefone: $('telefone'),
        bio: $('bio'),
        cidade: $('cidade'),
        uf: $('uf'),
        feedback: $('mensagemFeedback'),
        sidebar: $('sidebar'),
        overlay: $('sidebarOverlay'),
        btnMenu: $('btnMenuMobile'),
        btnFechar: $('btnFecharSidebar'),
        btnSair: $('btnSair'),
        btnSalvar: $('btnSalvarPerfil'),
        btnCancelar: $('btnCancelarEdicao'),
        btnNotificacoes: $('btnNotificacoes'),
        painelNotificacoes: $('painelNotificacoes'),
        indicadorNotificacoes: $('indicadorNotificacoes'),
        totalNotificacoes: $('totalNotificacoes'),
        btnMarcarTodas: $('btnMarcarTodasLidas'),
        listaNotificacoes: $('listaNotificacoes')
    };

    const dadosDemonstracao = {
        perfil: {
            id: 2,
            nome: 'Carlos Oliveira',
            email: 'carlos@email.com',
            telefone: '(11) 99999-9999',
            bio: 'Profissional com mais de 8 anos de experiência na área de manutenção residencial. Trabalho com instalações, reparos e serviços elétricos, sempre priorizando a qualidade e a satisfação dos clientes.',
            cidade: 'São Paulo',
            uf: 'SP',
            verificado: true
        },
        notificacoes: [
            {
                id: 1,
                titulo: 'Novo pedido recebido',
                descricao: 'Você recebeu uma nova solicitação de serviço.',
                criada_em: '2026-12-12',
                lida: false
            },
            {
                id: 2,
                titulo: 'Avaliação recebida',
                descricao: 'Um cliente avaliou seu último atendimento.',
                criada_em: '2026-12-11',
                lida: false
            },
            {
                id: 3,
                titulo: 'Perfil atualizado',
                descricao: 'Suas informações profissionais estão disponíveis.',
                criada_em: '2026-12-10',
                lida: true
            }
        ]
    };

    let perfilOriginal = null;
    let notificacoes = [];

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caractere]);
    }

    function obterUsuario(resposta) {
        if (!resposta) return null;

        return resposta.perfil ||
            resposta.usuario ||
            resposta.dados?.perfil ||
            resposta.dados?.usuario ||
            resposta.dados ||
            resposta;
    }

    function obterListaNotificacoes(resposta) {
        const dados = resposta?.dados || resposta;

        if (Array.isArray(dados)) return dados;
        if (Array.isArray(dados?.notificacoes)) return dados.notificacoes;
        if (Array.isArray(dados?.resultados)) return dados.resultados;
        if (Array.isArray(dados?.items)) return dados.items;

        return [];
    }

    function notificacaoEstaLida(item) {
        return item.lida === true ||
            item.lida === 1 ||
            item.lida === '1' ||
            item.lido === true ||
            item.lido === 1 ||
            Boolean(item.lida_em);
    }

    function exibirFeedback(mensagem, tipo = 'sucesso') {
        if (!elementos.feedback) return;

        elementos.feedback.textContent = mensagem;
        elementos.feedback.className = `perfil-feedback ${tipo}`;
        elementos.feedback.hidden = false;
    }

    function limparFeedback() {
        if (!elementos.feedback) return;

        elementos.feedback.hidden = true;
        elementos.feedback.textContent = '';
    }

    function limparErros() {
        ['Nome', 'Telefone', 'Bio', 'Cidade', 'Uf'].forEach(campo => {
            const erro = $(`erro${campo}`);
            if (erro) erro.textContent = '';
        });

        document.querySelectorAll('.perfil-campo').forEach(campo => {
            campo.classList.remove('campo-invalido');
        });
    }

    function exibirErro(campo, mensagem) {
        const nomeCampo = campo.charAt(0).toUpperCase() + campo.slice(1);
        const erro = $(`erro${nomeCampo}`);
        const input = $(campo);

        if (erro) erro.textContent = mensagem;
        input?.closest('.perfil-campo')?.classList.add('campo-invalido');
    }

    function obterDadosFormulario() {
        return {
            nome: elementos.nome.value.trim(),
            email: elementos.email.value.trim(),
            telefone: elementos.telefone.value.trim(),
            bio: elementos.bio.value.trim(),
            cidade: elementos.cidade.value.trim(),
            uf: elementos.uf.value.trim().toUpperCase()
        };
    }

    function preencherResumo(perfil) {
        const nome = perfil.nome || 'Colaborador';
        const localizacao = [perfil.cidade, perfil.uf].filter(Boolean).join(' - ');

        const nomeHeader = $('nomeColaboradorHeader');
        const nomeSidebar = $('nomeColaboradorSidebar');
        const nomeResumo = $('nomeResumoPerfil');
        const emailResumo = $('emailResumoPerfil');
        const telefoneResumo = $('telefoneResumoPerfil');
        const localizacaoResumo = $('localizacaoResumoPerfil');
        const status = $('statusPerfil');

        if (nomeHeader) nomeHeader.textContent = nome;
        if (nomeSidebar) nomeSidebar.textContent = nome;
        if (nomeResumo) nomeResumo.textContent = nome;
        if (emailResumo) emailResumo.textContent = perfil.email || 'Não informado';
        if (telefoneResumo) telefoneResumo.textContent = perfil.telefone || 'Não informado';
        if (localizacaoResumo) {
            localizacaoResumo.textContent = localizacao || 'Localização não informada';
        }

        if (status) {
            const verificado = perfil.verificado === true ||
                perfil.verificado === 1 ||
                perfil.verificado === '1';

            status.innerHTML = `
                <span class="status-indicador"></span>
                ${verificado ? 'Perfil verificado' : 'Perfil não verificado'}
            `;

            status.classList.toggle('verificado', verificado);
        }
    }

    function preencherFormulario(perfil) {
        elementos.nome.value = perfil.nome || '';
        elementos.email.value = perfil.email || '';
        elementos.telefone.value = perfil.telefone || '';
        elementos.bio.value = perfil.bio || '';
        elementos.cidade.value = perfil.cidade || '';
        elementos.uf.value = perfil.uf || '';

        perfilOriginal = { ...perfil };
        preencherResumo(perfil);
    }

    async function buscarPerfil() {
        if (!api || typeof api.buscarPerfil !== 'function') {
            throw new Error('O serviço de perfil não foi carregado corretamente.');
        }

        const resposta = await api.buscarPerfil();
        const perfil = obterUsuario(resposta);

        if (!perfil || !perfil.id) {
            throw new Error('Não foi possível identificar os dados do perfil.');
        }

        return perfil;
    }

    async function carregarPerfil() {
        if (modoVisualizacao) {
            preencherFormulario(dadosDemonstracao.perfil);
            return;
        }

        if (painelApi && typeof painelApi.obterSessao === 'function' &&
            !painelApi.obterSessao()) {
            window.location.href = 'login.html';
            return;
        }

        try {
            const perfil = await buscarPerfil();
            preencherFormulario(perfil);
        } catch (erro) {
            console.error('Erro ao carregar perfil:', erro);
            exibirFeedback(erro.message || 'Erro ao carregar o perfil.', 'erro');
        }
    }

    function validarFormulario() {
        limparErros();

        const dados = obterDadosFormulario();
        let valido = true;

        if (dados.nome.length < 3 || dados.nome.length > 150) {
            exibirErro('nome', 'Informe um nome entre 3 e 150 caracteres.');
            valido = false;
        }

        if (dados.telefone && !/^[\d\s()+.-]{8,20}$/.test(dados.telefone)) {
            exibirErro('telefone', 'Informe um telefone válido.');
            valido = false;
        }

        if (dados.bio.length > 1000) {
            exibirErro('bio', 'A apresentação deve ter até 1000 caracteres.');
            valido = false;
        }

        if (dados.cidade.length > 100) {
            exibirErro('cidade', 'A cidade deve ter até 100 caracteres.');
            valido = false;
        }

        if (dados.uf && !/^[A-Z]{2}$/.test(dados.uf)) {
            exibirErro('uf', 'Selecione um estado válido.');
            valido = false;
        }

        return valido;
    }

    async function salvarPerfil(evento) {
        evento.preventDefault();
        limparFeedback();

        if (!validarFormulario()) {
            exibirFeedback('Verifique os campos destacados.', 'erro');
            return;
        }

        const dados = obterDadosFormulario();
        const atualizacao = {
            nome: dados.nome,
            telefone: dados.telefone || null,
            bio: dados.bio || null,
            cidade: dados.cidade || null,
            uf: dados.uf || null
        };

        const textoOriginal = elementos.btnSalvar.innerHTML;

        elementos.btnSalvar.disabled = true;
        elementos.btnSalvar.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';

        try {
            if (modoVisualizacao) {
                Object.assign(dadosDemonstracao.perfil, atualizacao);
                preencherFormulario(dadosDemonstracao.perfil);
                limparErros();
                exibirFeedback('Alterações simuladas com sucesso. Nenhum dado real foi modificado.');
                return;
            }

            if (!api || typeof api.atualizarPerfil !== 'function') {
                throw new Error('O serviço de atualização do perfil não está disponível.');
            }

            const resposta = await api.atualizarPerfil(atualizacao);
            const perfilResposta = obterUsuario(resposta);

            if (perfilResposta?.nome) {
                preencherFormulario({
                    ...perfilOriginal,
                    ...perfilResposta
                });
            } else {
                preencherFormulario({
                    ...perfilOriginal,
                    ...atualizacao
                });
            }

            limparErros();
            exibirFeedback('Perfil atualizado com sucesso.');
        } catch (erro) {
            console.error('Erro ao salvar perfil:', erro);
            exibirFeedback(erro.message || 'Não foi possível atualizar o perfil.', 'erro');
        } finally {
            elementos.btnSalvar.disabled = false;
            elementos.btnSalvar.innerHTML = textoOriginal;
        }
    }

    function cancelarEdicao() {
        if (!perfilOriginal) return;

        preencherFormulario(perfilOriginal);
        limparErros();
        limparFeedback();
    }

    function formatarData(data) {
        if (!data) return '';

        const texto = String(data);
        const partes = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);

        if (partes) {
            return `${partes[3]}/${partes[2]}/${partes[1]}`;
        }

        const convertida = new Date(data);

        return Number.isNaN(convertida.getTime())
            ? ''
            : convertida.toLocaleDateString('pt-BR');
    }

    function atualizarContador() {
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
            elementos.listaNotificacoes.innerHTML =
                '<p class="notificacoes-vazio">Nenhuma notificação encontrada.</p>';

            atualizarContador();
            return;
        }

        elementos.listaNotificacoes.innerHTML = notificacoes.map(item => {
            const id = Number(item.id);
            const lida = notificacaoEstaLida(item);
            const titulo = escaparHTML(item.titulo || item.tipo || 'Nova notificação');
            const descricao = escaparHTML(
                item.descricao || item.mensagem || item.conteudo || ''
            );
            const data = formatarData(
                item.criada_em || item.criado_em || item.data_criacao || item.data
            );

            return `
                <article class="notificacao-item ${lida ? 'lida' : 'nao-lida'}" data-id="${id}">
                    <div class="notificacao-conteudo">
                        <strong>${titulo}</strong>
                        ${descricao ? `<p>${descricao}</p>` : ''}
                        ${data ? `<small>${data}</small>` : ''}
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

        atualizarContador();
    }

    async function carregarNotificacoes() {
        if (modoVisualizacao) {
            notificacoes = dadosDemonstracao.notificacoes.map(item => ({ ...item }));
            renderizarNotificacoes();
            return;
        }

        if (!painelApi || typeof painelApi.buscarNotificacoesColaborador !== 'function') {
            if (elementos.listaNotificacoes) {
                elementos.listaNotificacoes.innerHTML =
                    '<p class="notificacoes-erro">Notificações indisponíveis.</p>';
            }
            return;
        }

        try {
            const resposta = await painelApi.buscarNotificacoesColaborador();

            notificacoes = obterListaNotificacoes(resposta);
            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro ao carregar notificações:', erro);

            if (elementos.listaNotificacoes) {
                elementos.listaNotificacoes.innerHTML =
                    `<p class="notificacoes-erro">${escaparHTML(erro.message)}</p>`;
            }
        }
    }

    async function marcarTodasComoLidas() {
        if (!notificacoes.some(item => !notificacaoEstaLida(item))) return;

        try {
            if (!modoVisualizacao) {
                if (typeof painelApi?.marcarTodasNotificacoesComoLidas !== 'function') {
                    throw new Error('Não foi possível atualizar as notificações.');
                }

                await painelApi.marcarTodasNotificacoesComoLidas();
            }

            notificacoes = notificacoes.map(item => ({
                ...item,
                lida: true,
                lida_em: item.lida_em || new Date().toISOString()
            }));

            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro ao marcar notificações:', erro);
            exibirFeedback(erro.message || 'Não foi possível atualizar as notificações.', 'erro');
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
            if (modoVisualizacao) {
                if (acao === 'excluir') {
                    notificacoes = notificacoes.filter(item => Number(item.id) !== id);
                } else if (acao === 'lida') {
                    notificacoes = notificacoes.map(item =>
                        Number(item.id) === id
                            ? { ...item, lida: true, lida_em: new Date().toISOString() }
                            : item
                    );
                }
            } else if (acao === 'lida') {
                if (typeof painelApi?.marcarNotificacaoComoLida !== 'function') {
                    throw new Error('Não foi possível marcar a notificação como lida.');
                }

                await painelApi.marcarNotificacaoComoLida(id);

                notificacoes = notificacoes.map(item =>
                    Number(item.id) === id
                        ? { ...item, lida: true, lida_em: new Date().toISOString() }
                        : item
                );
            } else if (acao === 'excluir') {
                if (typeof painelApi?.excluirNotificacao !== 'function') {
                    throw new Error('Não foi possível excluir a notificação.');
                }

                await painelApi.excluirNotificacao(id);
                notificacoes = notificacoes.filter(item => Number(item.id) !== id);
            }

            renderizarNotificacoes();
        } catch (erro) {
            console.error('Erro na ação da notificação:', erro);
            exibirFeedback(erro.message || 'Não foi possível executar a ação.', 'erro');
            botao.disabled = false;
        }
    }

    function alternarNotificacoes() {
        if (!elementos.painelNotificacoes) return;

        const aberto = !elementos.painelNotificacoes.hidden;

        elementos.painelNotificacoes.hidden = aberto;
        elementos.btnNotificacoes?.setAttribute('aria-expanded', String(!aberto));
    }

    // MENU MOBILE: MESMAS CLASSES DO PAINEL COLABORADOR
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

    function encerrarSessao() {
        if (modoVisualizacao) {
            window.location.href = 'login.html';
            return;
        }

        if (typeof painelApi?.encerrarSessao === 'function') {
            painelApi.encerrarSessao();
        } else {
            console.error('Função de encerramento de sessão indisponível.');
        }
    }

    function configurarEventos() {
        elementos.formulario?.addEventListener('submit', salvarPerfil);
        elementos.btnCancelar?.addEventListener('click', cancelarEdicao);
        elementos.btnSair?.addEventListener('click', encerrarSessao);

        elementos.btnMenu?.addEventListener('click', () => {
            elementos.sidebar?.classList.contains('aberto')
                ? fecharSidebar()
                : abrirSidebar();
        });

        elementos.btnFechar?.addEventListener('click', fecharSidebar);
        elementos.overlay?.addEventListener('click', fecharSidebar);

        elementos.btnNotificacoes?.addEventListener('click', alternarNotificacoes);
        elementos.btnMarcarTodas?.addEventListener('click', marcarTodasComoLidas);
        elementos.listaNotificacoes?.addEventListener('click', acaoNotificacao);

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

        document.addEventListener('keydown', evento => {
            if (evento.key === 'Escape') {
                fecharSidebar();

                if (elementos.painelNotificacoes) {
                    elementos.painelNotificacoes.hidden = true;
                }

                elementos.btnNotificacoes?.setAttribute('aria-expanded', 'false');
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 991) fecharSidebar();
        });

        [
            elementos.nome,
            elementos.telefone,
            elementos.bio,
            elementos.cidade,
            elementos.uf
        ].filter(Boolean).forEach(campo => {
            campo.addEventListener('input', () => {
                campo.closest('.perfil-campo')?.classList.remove('campo-invalido');

                const nomeErro = campo.id.charAt(0).toUpperCase() + campo.id.slice(1);
                const erro = $(`erro${nomeErro}`);

                if (erro) erro.textContent = '';
            });
        });
    }

    async function inicializar() {
        configurarEventos();

        await Promise.all([
            carregarPerfil(),
            carregarNotificacoes()
        ]);
    }

    inicializar();
});
