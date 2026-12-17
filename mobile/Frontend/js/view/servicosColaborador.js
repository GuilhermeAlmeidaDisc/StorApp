
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const preview = new URLSearchParams(location.search).get('visualizar') === '1';
    const $ = id => document.getElementById(id);
    const form = $('formServico');
    const lista = $('listaServicos');
    const cardForm = $('cardFormularioServico');

    let servicos = [], categorias = [], servicoEditando = null;
    let acaoPendente = null;

    const exemplos = [
        { id: 1, categoria_id: 1, categoria: 'Elétrica', titulo: 'Instalação elétrica', descricao: 'Instalação e manutenção elétrica residencial.', tipo_preco: 'fixo', preco: 180, ativo: 1 },
        { id: 2, categoria_id: 2, categoria: 'Hidráulica', titulo: 'Reparos hidráulicos', descricao: 'Consertos de torneiras e vazamentos.', tipo_preco: 'hora', preco: 90, ativo: 1 },
        { id: 3, categoria_id: 3, categoria: 'Pintura', titulo: 'Pintura residencial', descricao: 'Orçamento personalizado para pintura.', tipo_preco: 'orcamento', preco: null, ativo: 0 }
    ];

    // MENU MOBILE
    const sidebar = $('headerNav');
    const btnMenuMobile = $('headerMenuToggle');
    const btnFecharSidebar = $('btnFecharSidebar');
    const sidebarOverlay = $('sidebarOverlay');

    function fecharSidebar() {
        sidebar?.classList.remove('aberto');
        sidebarOverlay?.classList.remove('ativo');
        document.body.classList.remove('sidebar-aberta');
        btnMenuMobile?.setAttribute('aria-expanded', 'false');
    }

    function abrirSidebar() {
        sidebar?.classList.add('aberto');
        sidebarOverlay?.classList.add('ativo');
        document.body.classList.add('sidebar-aberta');
        btnMenuMobile?.setAttribute('aria-expanded', 'true');
    }

    btnMenuMobile?.addEventListener('click', () => {
        sidebar?.classList.contains('aberto')
            ? fecharSidebar()
            : abrirSidebar();
    });

    btnFecharSidebar?.addEventListener('click', fecharSidebar);
    sidebarOverlay?.addEventListener('click', fecharSidebar);

    sidebar?.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', fecharSidebar);
    });

    document.addEventListener('keydown', evento => {
        if (evento.key === 'Escape') fecharSidebar();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 991) fecharSidebar();
    });

    // MENSAGENS
    function mensagem(texto, tipo = 'sucesso') {
        const elemento = $('mensagemFeedback');
        elemento.textContent = texto;
        elemento.className = `servicos-colab-feedback ${tipo}`;
        elemento.hidden = false;
        elemento.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function limparMensagem() {
        const elemento = $('mensagemFeedback');
        elemento.textContent = '';
        elemento.className = 'servicos-colab-feedback';
        elemento.hidden = true;
    }
    function escapar(valor = '') {
        return String(valor).replace(/[&<>"']/g, caractere => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;',
            '"': '&quot;', "'": '&#039;'
        })[caractere]);
    }

    function formatarPreco(servico) {
        if (servico.tipo_preco === 'orcamento') return 'Sob orçamento';

        const preco = Number(servico.preco || 0).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });

        return servico.tipo_preco === 'hora' ? `${preco}/hora` : preco;
    }

    // RESUMO E CATEGORIAS
    function atualizarResumo() {
        $('totalServicos').textContent = servicos.length;
        $('totalAtivos').textContent = servicos.filter(s => Number(s.ativo) === 1).length;
        $('totalInativos').textContent = servicos.filter(s => Number(s.ativo) === 0).length;
    }

    function carregarCategorias() {
        const opcoes = categorias.map(c =>
            `<option value="${c.id}">${escapar(c.nome)}</option>`
        ).join('');

        $('categoriaServico').innerHTML =
            '<option value="">Selecione uma categoria</option>' + opcoes;

        $('filtroCategoriaServico').innerHTML =
            '<option value="">Todas as categorias</option>' + opcoes;
    }

    // LISTAGEM
    function renderizarServicos() {
        const status = $('filtroStatusServico').value;
        const categoria = $('filtroCategoriaServico').value;
        const termo = $('filtroBuscaServico').value.trim().toLowerCase();

        const filtrados = servicos.filter(s => {
            const correspondeStatus = status === 'todos' ||
                (status === 'ativo' && Number(s.ativo) === 1) ||
                (status === 'inativo' && Number(s.ativo) === 0);

            const correspondeCategoria =
                !categoria || String(s.categoria_id) === categoria;

            const correspondeBusca = !termo ||
                `${s.titulo} ${s.descricao || ''} ${s.categoria || ''}`
                    .toLowerCase().includes(termo);

            return correspondeStatus && correspondeCategoria && correspondeBusca;
        });

        $('quantidadeServicos').textContent = `${filtrados.length} serviço(s)`;

        lista.innerHTML = filtrados.length ? filtrados.map(s => `
            <article class="servico-colab-item">
                <div class="servico-colab-dados">
                    <div class="servico-colab-cabecalho">
                        <h3>${escapar(s.titulo)}</h3>
                        <span class="servico-colab-status ${Number(s.ativo) === 0 ? 'inativo' : ''}">
                            ${Number(s.ativo) === 1 ? 'Ativo' : 'Inativo'}
                        </span>
                    </div>
                    <p>${escapar(s.descricao || 'Sem descrição.')}</p>
                    <div class="servico-colab-metadados">
                        <span><i class="fas fa-tag"></i> ${escapar(s.categoria || 'Sem categoria')}</span>
                        <span><i class="fas fa-dollar-sign"></i> ${formatarPreco(s)}</span>
                    </div>
                </div>
                <div class="servico-colab-acoes">
                    <button type="button" class="btn-servico-acao btn-editar-servico" data-editar="${s.id}">
                        <i class="fas fa-pen"></i> Editar
                    </button>
                    ${Number(s.ativo) === 1 ? `
                        <button type="button" class="btn-servico-acao btn-alternar-servico" data-desativar="${s.id}">
                            <i class="fas fa-ban"></i> Desativar
                        </button>` : ''}
                </div>
            </article>
        `).join('') : `
            <div class="lista-servicos-vazia">
                <i class="fas fa-briefcase"></i>
                <p>Nenhum serviço encontrado.</p>
            </div>`;
    }

    // CARREGAMENTO
    async function carregarDados() {
        try {
            if (preview) {
                categorias = [
                    { id: 1, nome: 'Elétrica' },
                    { id: 2, nome: 'Hidráulica' },
                    { id: 3, nome: 'Pintura' }
                ];

                servicos = exemplos.map(s => ({ ...s }));
            } else {
                const [resCategorias, resServicos] = await Promise.all([
                    fetch(`${window.CONFIG?.API_URL}/categorias`),
                    window.servicosColaboradorFetch.listar()
                ]);

                if (!resCategorias.ok) {
                    throw new Error('Não foi possível carregar as categorias.');
                }

                const dadosCategorias = await resCategorias.json();
                categorias = dadosCategorias.categorias || dadosCategorias.dados || [];
                servicos = resServicos.servicos || [];
            }

            carregarCategorias();
            atualizarResumo();
            renderizarServicos();
        } catch (erro) {
            mensagem(erro.message || 'Não foi possível carregar os serviços.', 'erro');
        }
    }

    // FORMULÁRIO
    function abrirFormulario(servico = null) {
        limparMensagem();
        form.reset();
        servicoEditando = servico?.id || null;

        $('servicoId').value = servicoEditando || '';
        $('tituloFormularioServico').textContent = servico ? 'Editar serviço' : 'Novo serviço';
        $('tituloServico').value = servico?.titulo || '';
        $('categoriaServico').value = servico?.categoria_id || '';
        $('descricaoServico').value = servico?.descricao || '';
        $('tipoPreco').value = servico?.tipo_preco || 'fixo';
        $('precoServico').value = servico?.preco ?? '';

        atualizarCampoPreco();
        atualizarContador();
        cardForm.hidden = false;
        cardForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function fecharFormulario() {
        cardForm.hidden = true;
        form.reset();
        servicoEditando = null;
        limparErros();
    }

    function atualizarCampoPreco() {
        const tipo = $('tipoPreco').value;
        $('campoPreco').hidden = tipo === 'orcamento';
        $('precoServico').required = tipo !== 'orcamento';
        $('ajudaPreco').textContent = tipo === 'hora'
            ? 'Informe o valor cobrado por hora.'
            : 'Informe o valor cobrado pelo serviço.';
    }

    function atualizarContador() {
        $('contadorDescricao').textContent = `${$('descricaoServico').value.length}/2000`;
    }

    function limparErros() {
        ['Titulo', 'Categoria', 'Descricao', 'TipoPreco', 'Preco'].forEach(campo => {
            $(`erro${campo}`).textContent = '';
        });

        form.querySelectorAll('.campo-invalido').forEach(campo =>
            campo.classList.remove('campo-invalido')
        );
    }

    function validarFormulario() {
        limparErros();
        let valido = true;

        const campos = [
            ['tituloServico', 'erroTitulo', 'O título é obrigatório.'],
            ['categoriaServico', 'erroCategoria', 'Selecione uma categoria.'],
            ['descricaoServico', 'erroDescricao', 'Descrição inválida.'],
            ['tipoPreco', 'erroTipoPreco', 'Selecione um tipo de preço.']
        ];

        campos.forEach(([id, erro, texto]) => {
            if (!$(id).value.trim()) {
                $(erro).textContent = texto;
                $(id).classList.add('campo-invalido');
                valido = false;
            }
        });

        if ($('tituloServico').value.trim().length > 120) {
            $('erroTitulo').textContent = 'O título deve ter no máximo 120 caracteres.';
            $('tituloServico').classList.add('campo-invalido');
            valido = false;
        }

        if ($('descricaoServico').value.length > 2000) {
            $('erroDescricao').textContent = 'A descrição deve ter no máximo 2000 caracteres.';
            $('descricaoServico').classList.add('campo-invalido');
            valido = false;
        }

        if ($('tipoPreco').value !== 'orcamento') {
            const preco = Number($('precoServico').value);

            if (!$('precoServico').value.trim() || !Number.isFinite(preco) || preco <= 0) {
                $('erroPreco').textContent = 'Informe um preço válido e não negativo.';
                $('precoServico').classList.add('campo-invalido');
                valido = false;
            }
        }

        return valido;
    }

    async function salvarServico(evento) {
        evento.preventDefault();
        limparMensagem();

        if (!validarFormulario()) return;

        const dados = {
            titulo: $('tituloServico').value.trim(),
            categoria_id: Number($('categoriaServico').value),
            descricao: $('descricaoServico').value.trim(),
            tipo_preco: $('tipoPreco').value,
            preco: $('tipoPreco').value === 'orcamento'
                ? null
                : Number($('precoServico').value)
        };

        const botao = $('btnSalvarServico');
        botao.disabled = true;

        try {
            if (preview) {
                if (servicoEditando) {
                    servicos = servicos.map(s => s.id === servicoEditando
                        ? {
                            ...s,
                            ...dados,
                            categoria: categorias.find(c => c.id === dados.categoria_id)?.nome
                        }
                        : s);
                } else {
                    servicos.unshift({
                        ...dados,
                        id: Date.now(),
                        categoria: categorias.find(c => c.id === dados.categoria_id)?.nome,
                        ativo: 1
                    });
                }
            } else if (servicoEditando) {
                await window.servicosColaboradorFetch.atualizar(servicoEditando, dados);
            } else {
                await window.servicosColaboradorFetch.cadastrar(dados);
            }

            const estavaEditando = Boolean(servicoEditando);
            fecharFormulario();
            await carregarDados();

            mensagem(estavaEditando
                ? 'Serviço atualizado com sucesso.'
                : 'Serviço cadastrado com sucesso.');
        } catch (erro) {
            mensagem(erro.message || 'Não foi possível salvar o serviço.', 'erro');
        } finally {
            botao.disabled = false;
        }
    }

    // DESATIVAÇÃO
    function confirmarDesativacao(servico) {
        acaoPendente = servico.id;
        $('tituloModalServico').textContent = 'Desativar serviço';
        $('mensagemModalServico').textContent =
            `Deseja realmente desativar "${servico.titulo}"? Ele deixará de aparecer para os clientes.`;

        const modal = $('modalConfirmarServico');

        if (window.bootstrap?.Modal) {
            window.bootstrap.Modal.getOrCreateInstance(modal).show();
        } else {
            modal.hidden = false;
        }
    }

    async function desativarServico() {
        if (!acaoPendente) return;

        const botao = $('btnConfirmarAlteracaoServico');
        botao.disabled = true;

        try {
            if (preview) {
                servicos = servicos.map(s =>
                    s.id === acaoPendente ? { ...s, ativo: 0 } : s
                );
            } else {
                await window.servicosColaboradorFetch.desativar(acaoPendente);
            }

            if (window.bootstrap?.Modal) {
                window.bootstrap.Modal.getOrCreateInstance($('modalConfirmarServico')).hide();
            } else {
                $('modalConfirmarServico').hidden = true;
            }

            acaoPendente = null;
            await carregarDados();
            mensagem('Serviço desativado com sucesso.');
        } catch (erro) {
            mensagem(erro.message || 'Não foi possível desativar o serviço.', 'erro');
        } finally {
            botao.disabled = false;
        }
    }

    // EVENTOS
    $('btnNovoServico').addEventListener('click', () => abrirFormulario());
    $('btnFecharFormulario').addEventListener('click', fecharFormulario);
    $('btnCancelarServico').addEventListener('click', fecharFormulario);
    $('tipoPreco').addEventListener('change', atualizarCampoPreco);
    $('descricaoServico').addEventListener('input', atualizarContador);
    form.addEventListener('submit', salvarServico);

    ['filtroStatusServico', 'filtroCategoriaServico'].forEach(id =>
        $(id).addEventListener('change', renderizarServicos)
    );

    $('filtroBuscaServico').addEventListener('input', renderizarServicos);
    $('btnAtualizarServicos').addEventListener('click', carregarDados);
    $('btnConfirmarAlteracaoServico').addEventListener('click', desativarServico);

    lista.addEventListener('click', evento => {
        const editar = evento.target.closest('[data-editar]');
        const desativar = evento.target.closest('[data-desativar]');

        if (editar) {
            const servico = servicos.find(s => s.id === Number(editar.dataset.editar));
            if (servico) abrirFormulario(servico);
        }

        if (desativar) {
            const servico = servicos.find(s => s.id === Number(desativar.dataset.desativar));
            if (servico) confirmarDesativacao(servico);
        }
    });

    // SESSÃO
    if (preview) {
        $('nomeColaboradorSidebar').textContent = 'Carlos Oliveira';
        $('nomeColaboradorHeader').textContent = 'Carlos Oliveira';
    } else {
        window.painelColaboradorFetch?.carregarNomeColaborador();
    }

    if (!preview) {
        const sessao = window.painelColaboradorFetch?.obterSessao();

        if (!sessao) {
            window.location.href = 'login.html';
            return;
        }
    }

    carregarDados();
});
