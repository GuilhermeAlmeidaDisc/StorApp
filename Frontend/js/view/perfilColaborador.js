
/* STORAPP — PERFIL DO COLABORADOR */
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const api = window.perfilColaboradorFetch;
    const painelApi = window.painelColaboradorFetch;
    const modoVisualizacao =
        new URLSearchParams(window.location.search).get('visualizar') === '1';

    if (!modoVisualizacao && (!api || !painelApi)) {
        console.error('APIs do perfil não foram carregadas.');
        return;
    }

    const $ = (seletor) => document.querySelector(seletor);
    const elementos = {
        formulario: $('#formPerfil'),
        nome: $('#nome'),
        email: $('#email'),
        telefone: $('#telefone'),
        bio: $('#bio'),
        cidade: $('#cidade'),
        uf: $('#uf'),
        feedback: $('#mensagemFeedback'),
        sidebar: $('#sidebar'),
        overlay: $('#sidebarOverlay'),
        btnMenu: $('#btnMenuMobile'),
        btnFechar: $('#btnFecharSidebar'),
        btnSair: $('#btnSair'),
        btnSalvar: $('#btnSalvarPerfil'),
        btnCancelar: $('#btnCancelarEdicao'),
        btnNotificacoes: $('#btnNotificacoes'),
        painelNotificacoes: $('#painelNotificacoes'),
        btnMarcarTodas: $('#btnMarcarTodasLidas'),
        listaNotificacoes: $('#listaNotificacoes')
    };

    const dadosDemonstracao = {
        perfil: {
            id: 1,
            nome: 'Carlos Eduardo Silva',
            email: 'carlos.silva@email.com',
            telefone: '(11) 98765-4321',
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
                criado_em: '2026-12-12',
                lida: false
            },
            {
                id: 2,
                titulo: 'Avaliação recebida',
                descricao: 'Um cliente avaliou seu último atendimento.',
                criado_em: '2026-12-11',
                lida: false
            },
            {
                id: 3,
                titulo: 'Perfil atualizado',
                descricao: 'Suas informações profissionais estão disponíveis.',
                criado_em: '2026-12-10',
                lida: true
            }
        ]
    };

    let perfilOriginal = null;
    let notificacoes = [];

    function obterUsuario(dados) {
        return dados?.usuario ||
            dados?.dados?.usuario ||
            dados?.dados ||
            dados?.perfil ||
            dados;
    }

    function exibirFeedback(mensagem, tipo = 'sucesso') {
        elementos.feedback.textContent = mensagem;
        elementos.feedback.className = `perfil-feedback ${tipo}`;
        elementos.feedback.hidden = false;
    }

    function limparFeedback() {
        elementos.feedback.hidden = true;
        elementos.feedback.textContent = '';
    }

    function limparErros() {
        ['Nome', 'Telefone', 'Bio', 'Cidade', 'Uf'].forEach((campo) => {
            const erro = $(`#erro${campo}`);
            if (erro) erro.textContent = '';
        });

        document.querySelectorAll('.perfil-campo').forEach((campo) => {
            campo.classList.remove('campo-invalido');
        });
    }

    function exibirErro(campo, mensagem) {
        const erro = $(`#erro${campo.charAt(0).toUpperCase()}${campo.slice(1)}`);
        const input = $(`#${campo}`);

        if (erro) erro.textContent = mensagem;
        input?.closest('.perfil-campo')?.classList.add('campo-invalido');
    }

    function preencherResumo(perfil) {
        const nome = perfil.nome || 'Colaborador';
        const localizacao = [perfil.cidade, perfil.uf].filter(Boolean).join(' - ');

        $('#nomeColaboradorHeader').textContent = nome;
        $('#nomeColaboradorSidebar').textContent = nome;
        $('#nomeResumoPerfil').textContent = nome;
        $('#emailResumoPerfil').textContent = perfil.email || 'Não informado';
        $('#telefoneResumoPerfil').textContent = perfil.telefone || 'Não informado';
        $('#localizacaoResumoPerfil').textContent = localizacao || 'Localização não informada';

        const status = $('#statusPerfil');
        status.innerHTML = `
            <span class="status-indicador"></span>
            ${perfil.verificado ? 'Perfil verificado' : 'Perfil não verificado'}
        `;
        status.classList.toggle('verificado', Boolean(perfil.verificado));
    }

    function preencherFormulario(perfil) {
        elementos.nome.value = perfil.nome || '';
        elementos.email.value = perfil.email || '';
        elementos.telefone.value = perfil.telefone || '';
        elementos.bio.value = perfil.bio || '';
        elementos.cidade.value = perfil.cidade || '';
        elementos.uf.value = perfil.uf || '';

        perfilOriginal = {
            nome: elementos.nome.value,
            email: elementos.email.value,
            telefone: elementos.telefone.value,
            bio: elementos.bio.value,
            cidade: elementos.cidade.value,
            uf: elementos.uf.value
        };

        preencherResumo(perfil);
    }

    async function carregarPerfil() {
        if (modoVisualizacao) {
            preencherFormulario(dadosDemonstracao.perfil);
            return;
        }

        const sessao = painelApi.obterSessao();

        if (!sessao) {
            window.location.href = 'login.html';
            return;
        }

        try {
            const resposta = await api.buscarPerfil();
            const perfil = obterUsuario(resposta);

            if (!perfil || !perfil.id) {
                throw new Error('Não foi possível identificar os dados do perfil.');
            }

            preencherFormulario(perfil);
        } catch (erro) {
            exibirFeedback(erro.message, 'erro');
        }
    }

    function validarFormulario() {
        limparErros();

        let valido = true;
        const nome = elementos.nome.value.trim();
        const telefone = elementos.telefone.value.trim();
        const bio = elementos.bio.value.trim();
        const cidade = elementos.cidade.value.trim();
        const uf = elementos.uf.value.trim();

        if (!nome || nome.length < 3 || nome.length > 150) {
            exibirErro('nome', 'Informe um nome entre 3 e 150 caracteres.');
            valido = false;
        }

        if (telefone && !/^[\d\s()+.-]{8,20}$/.test(telefone)) {
            exibirErro('telefone', 'Informe um telefone válido.');
            valido = false;
        }

        if (bio.length > 1000) {
            exibirErro('bio', 'A apresentação deve ter até 1000 caracteres.');
            valido = false;
        }

        if (cidade.length > 80) {
            exibirErro('cidade', 'A cidade deve ter até 80 caracteres.');
            valido = false;
        }

        if (uf && !/^[A-Z]{2}$/.test(uf)) {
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

        const dados = {
            nome: elementos.nome.value.trim(),
            telefone: elementos.telefone.value.trim() || null,
            bio: elementos.bio.value.trim() || null,
            cidade: elementos.cidade.value.trim() || null,
            uf: elementos.uf.value || null
        };

        elementos.btnSalvar.disabled = true;
        elementos.btnSalvar.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';

        try {
            if (modoVisualizacao) {
                Object.assign(dadosDemonstracao.perfil, dados);
                preencherFormulario(dadosDemonstracao.perfil);
                exibirFeedback('Alterações simuladas com sucesso. Nenhum dado real foi modificado.');
                return;
            }

            const resposta = await api.atualizarPerfil(dados);
            const perfil = obterUsuario(resposta);

            if (perfil?.nome) {
                preencherFormulario(perfil);
            } else {
                await carregarPerfil();
            }

            limparErros();
            exibirFeedback('Perfil atualizado com sucesso.');
        } catch (erro) {
            exibirFeedback(erro.message, 'erro');
        } finally {
            elementos.btnSalvar.disabled = false;
            elementos.btnSalvar.innerHTML =
                '<i class="fa-solid fa-check"></i> Salvar alterações';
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

        const dataValida = new Date(data);
        return Number.isNaN(dataValida.getTime())
            ? ''
            : dataValida.toLocaleDateString('pt-BR');
    }

    function obterListaNotificacoes(resposta) {
        const dados = resposta?.dados || resposta;

        if (Array.isArray(dados)) return dados;

        return dados?.notificacoes ||
            dados?.resultados ||
            dados?.items ||
            [];
    }

    function atualizarContador() {
        const total = notificacoes.filter((item) => !item.lida).length;
        $('#totalNotificacoes').textContent =
            `${total} não lida${total !== 1 ? 's' : ''}`;

        $('#indicadorNotificacoes').hidden = total === 0;
    }

    function renderizarNotificacoes() {
        const lista = elementos.listaNotificacoes;

        if (!notificacoes.length) {
            lista.innerHTML =
                '<p class="notificacoes-vazio">Nenhuma notificação encontrada.</p>';
            atualizarContador();
            return;
        }

        lista.innerHTML = notificacoes.map((item) => {
            const id = Number(item.id);
            const titulo = item.titulo || item.mensagem || 'Nova notificação';
            const descricao = item.descricao || item.conteudo || '';
            const data = formatarData(item.criado_em || item.data);
            const lida = Boolean(item.lida);

            return `
                <article class="notificacao-item ${lida ? 'lida' : 'nao-lida'}" data-id="${id}">
                    <div class="notificacao-conteudo">
                        <strong>${escaparHTML(titulo)}</strong>
                        ${descricao ? `<p>${escaparHTML(descricao)}</p>` : ''}
                        ${data ? `<small>${data}</small>` : ''}
                    </div>
                    <div class="notificacao-acoes">
                        ${!lida ? `<button type="button" data-acao="ler" aria-label="Marcar como lida"><i class="fa-solid fa-check"></i></button>` : ''}
                        <button type="button" data-acao="excluir" aria-label="Excluir notificação"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </article>
            `;
        }).join('');

        atualizarContador();
    }

    function escaparHTML(valor) {
        return String(valor).replace(/[&<>"']/g, (caractere) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caractere]);
    }

    async function carregarNotificacoes() {
        if (modoVisualizacao) {
            notificacoes = dadosDemonstracao.notificacoes;
            renderizarNotificacoes();
            return;
        }

        try {
            const resposta = await painelApi.buscarNotificacoesColaborador();
            notificacoes = obterListaNotificacoes(resposta).map((item) => ({
                ...item,
                lida: Boolean(item.lida ?? item.lido ?? item.lida_em)
            }));

            renderizarNotificacoes();
        } catch (erro) {
            elementos.listaNotificacoes.innerHTML =
                `<p class="notificacoes-erro">${escaparHTML(erro.message)}</p>`;
        }
    }

    async function marcarTodasComoLidas() {
        try {
            if (!modoVisualizacao) {
                await painelApi.marcarTodasNotificacoesComoLidas();
            }

            notificacoes = notificacoes.map((item) => ({ ...item, lida: true }));
            renderizarNotificacoes();
        } catch (erro) {
            exibirFeedback(erro.message, 'erro');
        }
    }

    async function acaoNotificacao(evento) {
        const botao = evento.target.closest('button[data-acao]');
        if (!botao) return;

        const item = botao.closest('[data-id]');
        const id = Number(item?.dataset.id);
        const acao = botao.dataset.acao;

        if (!Number.isSafeInteger(id) || id <= 0) return;

        botao.disabled = true;

        try {
            if (modoVisualizacao) {
                notificacoes = notificacoes
                    .filter((notificacao) => acao !== 'excluir' || notificacao.id !== id)
                    .map((notificacao) => ({
                        ...notificacao,
                        lida: acao === 'ler' && notificacao.id === id
                            ? true
                            : notificacao.lida
                    }));
            } else {
                if (acao === 'ler') {
                    await painelApi.marcarNotificacaoComoLida(id);
                } else if (acao === 'excluir') {
                    await painelApi.excluirNotificacao(id);
                }

                await carregarNotificacoes();
            }

            renderizarNotificacoes();
        } catch (erro) {
            exibirFeedback(erro.message, 'erro');
            botao.disabled = false;
        }
    }

    function alternarNotificacoes() {
        const aberto = !elementos.painelNotificacoes.hidden;
        elementos.painelNotificacoes.hidden = aberto;
        elementos.btnNotificacoes.setAttribute('aria-expanded', String(!aberto));
    }

    function abrirSidebar() {
        elementos.sidebar.classList.add('sidebar-aberta');
        elementos.overlay.classList.add('ativo');
        elementos.btnMenu.setAttribute('aria-expanded', 'true');
    }

    function fecharSidebar() {
        elementos.sidebar.classList.remove('sidebar-aberta');
        elementos.overlay.classList.remove('ativo');
        elementos.btnMenu.setAttribute('aria-expanded', 'false');
    }

    function configurarEventos() {
        elementos.formulario.addEventListener('submit', salvarPerfil);
        elementos.btnCancelar.addEventListener('click', cancelarEdicao);

        elementos.btnSair.addEventListener('click', () => {
            if (modoVisualizacao) {
                window.location.href = 'login.html';
            } else {
                painelApi.encerrarSessao();
            }
        });

        elementos.btnMenu.addEventListener('click', abrirSidebar);
        elementos.btnFechar.addEventListener('click', fecharSidebar);
        elementos.overlay.addEventListener('click', fecharSidebar);

        elementos.btnNotificacoes.addEventListener('click', alternarNotificacoes);
        elementos.btnMarcarTodas.addEventListener('click', marcarTodasComoLidas);
        elementos.listaNotificacoes.addEventListener('click', acaoNotificacao);

        document.addEventListener('click', (evento) => {
            if (
                !evento.target.closest('.notificacoes-wrapper') &&
                !elementos.painelNotificacoes.hidden
            ) {
                elementos.painelNotificacoes.hidden = true;
                elementos.btnNotificacoes.setAttribute('aria-expanded', 'false');
            }
        });

        document.addEventListener('keydown', (evento) => {
            if (evento.key === 'Escape') {
                fecharSidebar();
                elementos.painelNotificacoes.hidden = true;
                elementos.btnNotificacoes.setAttribute('aria-expanded', 'false');
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 991) fecharSidebar();
        });
    }

    configurarEventos();
    carregarPerfil();
    carregarNotificacoes();
});
