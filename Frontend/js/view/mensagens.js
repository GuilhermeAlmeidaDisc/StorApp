
/* =====================================================
   STORAPP — VISUALIZAÇÃO DE ENDEREÇOS
===================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==================================================
    // ELEMENTOS
    // ==================================================

    const api = window.enderecosFetch;
    const painelApi = window.painelClienteFetch;

    const parametros = new URLSearchParams(window.location.search);
    const modoVisualizacao = parametros.get('visualizar') === '1';

    const sidebar = document.getElementById('sidebar');
    const btnMenuMobile = document.getElementById('btnMenuMobile');

    const btnNovoEndereco = document.getElementById('btnNovoEndereco');
    const btnFecharFormulario = document.getElementById('btnFecharFormulario');
    const btnCancelarEndereco = document.getElementById('btnCancelarEndereco');
    const btnSalvarEndereco = document.getElementById('btnSalvarEndereco');
    const btnObterLocalizacao = document.getElementById('btnObterLocalizacao');

    const cardFormulario = document.getElementById('cardFormularioEndereco');
    const formulario = document.getElementById('formEndereco');

    const listaEnderecos = document.getElementById('listaEnderecos');
    const contadorEnderecos = document.getElementById('contadorEnderecos');

    const mensagemFeedback = document.getElementById('mensagemFeedback');
    const tituloFormulario = document.getElementById('tituloFormularioEndereco');

    const campos = {
        cep: document.getElementById('cep'),
        rua: document.getElementById('rua'),
        numero: document.getElementById('numero'),
        complemento: document.getElementById('complemento'),
        bairro: document.getElementById('bairro'),
        cidade: document.getElementById('cidade'),
        uf: document.getElementById('uf'),
        latitude: document.getElementById('latitude'),
        longitude: document.getElementById('longitude')
    };

    const erros = {
        cep: document.getElementById('erroCep'),
        rua: document.getElementById('erroRua'),
        numero: document.getElementById('erroNumero'),
        complemento: document.getElementById('erroComplemento'),
        bairro: document.getElementById('erroBairro'),
        cidade: document.getElementById('erroCidade'),
        uf: document.getElementById('erroUf')
    };

    // Notificações
    const btnNotificacoes = document.getElementById('btnNotificacoes');
    const painelNotificacoes = document.getElementById('painelNotificacoes');
    const indicadorNotificacoes = document.getElementById('indicadorNotificacoes');
    const totalNotificacoes = document.getElementById('totalNotificacoes');
    const btnMarcarTodasLidas = document.getElementById('btnMarcarTodasLidas');
    const listaNotificacoes = document.getElementById('listaNotificacoes');

    // ==================================================
    // ESTADO
    // ==================================================

    let enderecos = [];
    let enderecoEditando = null;
    let dadosOriginais = null;
    let notificacoes = [];

    // ==================================================
    // DADOS DE DEMONSTRAÇÃO
    // ==================================================

    const enderecosDemonstracao = [
        {
            id: 1,
            cep: '01001-000',
            rua: 'Praça da Sé',
            numero: '100',
            complemento: 'Apartamento 12',
            bairro: 'Sé',
            cidade: 'São Paulo',
            uf: 'SP',
            latitude: null,
            longitude: null
        },
        {
            id: 2,
            cep: '01310-100',
            rua: 'Avenida Paulista',
            numero: '1500',
            complemento: '',
            bairro: 'Bela Vista',
            cidade: 'São Paulo',
            uf: 'SP',
            latitude: null,
            longitude: null
        }
    ];

    const notificacoesDemonstracao = [
        {
            id: 1,
            titulo: 'Pedido atualizado',
            mensagem: 'O status de um dos seus pedidos foi atualizado.',
            criada_em: new Date().toISOString(),
            lida_em: null
        },
        {
            id: 2,
            titulo: 'Bem-vindo ao StorAPP',
            mensagem: 'Continue organizando sua conta para aproveitar nossos serviços.',
            criada_em: new Date(Date.now() - 3600000).toISOString(),
            lida_em: new Date().toISOString()
        }
    ];

    // ==================================================
    // UTILITÁRIOS
    // ==================================================

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caractere]);
    }

    function obterDadosResposta(resultado) {
        return resultado?.dados ??
            resultado?.enderecos ??
            resultado?.endereco ??
            resultado?.usuario ??
            resultado;
    }

    function obterListaEnderecos(resultado) {
        const dados = obterDadosResposta(resultado);

        if (Array.isArray(dados)) {
            return dados;
        }

        if (Array.isArray(dados?.enderecos)) {
            return dados.enderecos;
        }

        if (dados && typeof dados === 'object' && dados.id) {
            return [dados];
        }

        return [];
    }

    function formatarCEP(cep) {
        const numeros = String(cep || '').replace(/\D/g, '');

        if (numeros.length !== 8) {
            return numeros;
        }

        return numeros.replace(/^(\d{5})(\d{3})$/, '$1-$2');
    }

    function mostrarFeedback(mensagem, tipo = 'sucesso') {
        mensagemFeedback.textContent = mensagem;
        mensagemFeedback.className = `enderecos-feedback ${tipo}`;
        mensagemFeedback.hidden = false;

        mensagemFeedback.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest'
        });
    }

    function limparFeedback() {
        mensagemFeedback.textContent = '';
        mensagemFeedback.hidden = true;
        mensagemFeedback.className = 'enderecos-feedback';
    }

    function limparErros() {
        Object.keys(erros).forEach(campo => {
            erros[campo].textContent = '';
            campos[campo].closest('.endereco-campo')?.classList.remove('invalido');
        });
    }

    function exibirErro(campo, mensagem) {
        erros[campo].textContent = mensagem;
        campos[campo].closest('.endereco-campo')?.classList.add('invalido');
    }

    function normalizarEndereco(endereco) {
        return {
            id: endereco.id,
            cep: endereco.cep || '',
            rua: endereco.rua || endereco.logradouro || '',
            numero: endereco.numero || '',
            complemento: endereco.complemento || '',
            bairro: endereco.bairro || '',
            cidade: endereco.cidade || '',
            uf: endereco.uf || '',
            latitude: endereco.latitude ?? '',
            longitude: endereco.longitude ?? ''
        };
    }

    // ==================================================
    // PERFIL E SESSÃO
    // ==================================================

    async function carregarPerfil() {

        if (modoVisualizacao) {
            atualizarNomeUsuario('Cliente demonstração');
            return;
        }

        if (!painelApi?.obterSessao) {
            throw new Error('Não foi possível verificar sua sessão.');
        }

        const sessao = painelApi.obterSessao();

        if (!sessao) {
            throw new Error('Sessão não encontrada.');
        }

        if (sessao.tipo && sessao.tipo !== 'cliente') {
            throw new Error('Esta área está disponível apenas para clientes.');
        }

        try {
            const resposta = await painelApi.buscarPerfilCliente();
            const perfil = resposta?.usuario ||
                resposta?.dados?.usuario ||
                resposta?.dados ||
                resposta?.perfil ||
                resposta;

            atualizarNomeUsuario(perfil?.nome || 'Cliente');
        } catch (erro) {
            throw erro;
        }
    }

    function atualizarNomeUsuario(nome) {
        const sidebarNome = document.getElementById('nomeClienteSidebar');
        const headerNome = document.getElementById('nomeClienteHeader');

        if (sidebarNome) sidebarNome.textContent = nome;
        if (headerNome) headerNome.textContent = nome;
    }

    // ==================================================
    // FORMULÁRIO
    // ==================================================

    function abrirFormulario(endereco = null) {

        limparFeedback();
        limparErros();

        enderecoEditando = endereco ? endereco.id : null;

        tituloFormulario.textContent = endereco
            ? 'Editar endereço'
            : 'Adicionar novo endereço';

        btnSalvarEndereco.innerHTML = endereco
            ? '<i class="fa-solid fa-check"></i> Salvar alterações'
            : '<i class="fa-solid fa-check"></i> Salvar endereço';

        formulario.reset();

        if (endereco) {

            const dados = normalizarEndereco(endereco);

            Object.keys(campos).forEach(campo => {
                campos[campo].value = dados[campo] ?? '';
            });

            dadosOriginais = { ...dados };

        } else {
            dadosOriginais = null;
        }

        cardFormulario.hidden = false;

        cardFormulario.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

        campos.cep.focus();
    }

    function fecharFormulario() {
        cardFormulario.hidden = true;
        formulario.reset();

        enderecoEditando = null;
        dadosOriginais = null;

        limparErros();
    }

    function validarFormulario() {

        limparErros();

        let valido = true;

        const cep = campos.cep.value.replace(/\D/g, '');
        const rua = campos.rua.value.trim();
        const numero = campos.numero.value.trim();
        const cidade = campos.cidade.value.trim();
        const uf = campos.uf.value.trim();

        if (cep.length !== 8) {
            exibirErro('cep', 'Informe um CEP válido com 8 números.');
            valido = false;
        }

        if (rua.length < 2) {
            exibirErro('rua', 'Informe o nome da rua ou logradouro.');
            valido = false;
        }

        if (!numero) {
            exibirErro('numero', 'Informe o número do endereço.');
            valido = false;
        }

        if (cidade.length < 2) {
            exibirErro('cidade', 'Informe uma cidade válida.');
            valido = false;
        }

        if (!/^[A-Za-z]{2}$/.test(uf)) {
            exibirErro('uf', 'Informe a sigla do estado com 2 letras.');
            valido = false;
        }

        return valido;
    }

    function obterDadosFormulario() {

        return {
            cep: campos.cep.value.trim(),
            rua: campos.rua.value.trim(),
            numero: campos.numero.value.trim(),
            complemento: campos.complemento.value.trim(),
            bairro: campos.bairro.value.trim(),
            cidade: campos.cidade.value.trim(),
            uf: campos.uf.value.trim().toUpperCase()
        };

    }

    // ==================================================
    // CADASTRAR / EDITAR
    // ==================================================

    async function salvarEndereco(evento) {

        evento.preventDefault();

        limparFeedback();

        if (!validarFormulario()) {
            return;
        }

        const dados = obterDadosFormulario();

        btnSalvarEndereco.disabled = true;
        btnSalvarEndereco.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Salvando...';

        try {

            if (modoVisualizacao) {

                if (enderecoEditando) {

                    enderecos = enderecos.map(endereco =>
                        endereco.id === enderecoEditando
                            ? { ...endereco, ...dados }
                            : endereco
                    );

                } else {

                    enderecos.push({
                        id: Date.now(),
                        ...dados
                    });

                }

            } else if (enderecoEditando) {

                await api.atualizarEndereco(enderecoEditando, dados);

            } else {

                await api.cadastrarEndereco(dados);

            }

            fecharFormulario();

            await carregarEnderecos();

            mostrarFeedback(
                enderecoEditando
                    ? 'Endereço atualizado com sucesso.'
                    : 'Endereço cadastrado com sucesso.'
            );

        } catch (erro) {

            mostrarFeedback(
                erro.message || 'Não foi possível salvar o endereço.',
                'erro'
            );

        } finally {

            btnSalvarEndereco.disabled = false;

            btnSalvarEndereco.innerHTML =
                '<i class="fa-solid fa-check"></i> Salvar endereço';

        }

    }

    // ==================================================
    // LISTAR ENDEREÇOS
    // ==================================================

    async function carregarEnderecos() {

        listaEnderecos.innerHTML = `
            <div class="enderecos-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Carregando seus endereços...</p>
            </div>
        `;

        try {

            if (modoVisualizacao) {
                renderizarEnderecos(enderecos);
                return;
            }

            const resposta = await api.listarEnderecos();

            enderecos = obterListaEnderecos(resposta)
                .map(normalizarEndereco);

            renderizarEnderecos(enderecos);

        } catch (erro) {

            listaEnderecos.innerHTML = `
                <div class="enderecos-erro">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <h3>Não foi possível carregar os endereços</h3>
                    <p>${escaparHTML(erro.message)}</p>
                    <button type="button" class="btn-vazio-adicionar"
                        id="btnTentarNovamente">
                        Tentar novamente
                    </button>
                </div>
            `;

            document.getElementById('btnTentarNovamente')
                ?.addEventListener('click', carregarEnderecos);

        }

    }

    // ==================================================
    // RENDERIZAR ENDEREÇOS
    // ==================================================

    function renderizarEnderecos(lista) {

        contadorEnderecos.textContent =
            `${lista.length} ${lista.length === 1 ? 'endereço' : 'endereços'}`;

        if (!lista.length) {

            listaEnderecos.innerHTML = `
                <div class="enderecos-vazio">
                    <i class="fa-solid fa-map-location-dot"></i>
                    <h3>Nenhum endereço cadastrado</h3>
                    <p>
                        Cadastre seu primeiro endereço para facilitar
                        o atendimento dos profissionais.
                    </p>
                    <button type="button" class="btn-vazio-adicionar"
                        id="btnAdicionarVazio">
                        <i class="fa-solid fa-plus"></i>
                        Adicionar endereço
                    </button>
                </div>
            `;

            document.getElementById('btnAdicionarVazio')
                ?.addEventListener('click', () => abrirFormulario());

            return;
        }

        listaEnderecos.innerHTML = lista.map(endereco => {

            const dados = normalizarEndereco(endereco);

            const enderecoCompleto = [
                dados.rua,
                dados.numero,
                dados.complemento,
                dados.bairro
            ].filter(Boolean).join(', ');

            const cidadeEstado = [
                dados.cidade,
                dados.uf
            ].filter(Boolean).join(' - ');

            return `
                <article class="endereco-card">

                    <div class="endereco-card-topo">

                        <div class="endereco-card-identificacao">

                            <div class="endereco-card-icone">
                                <i class="fa-solid fa-house"></i>
                            </div>

                            <div>
                                <h4>${escaparHTML(dados.rua)}</h4>
                                <span>Endereço cadastrado</span>
                            </div>

                        </div>

                        <div class="endereco-card-acoes">

                            <button type="button"
                                class="btn-editar-endereco"
                                data-acao="editar"
                                data-id="${escaparHTML(dados.id)}"
                                aria-label="Editar endereço">

                                <i class="fa-solid fa-pen"></i>

                            </button>

                            <button type="button"
                                class="btn-remover-endereco"
                                data-acao="remover"
                                data-id="${escaparHTML(dados.id)}"
                                aria-label="Desativar endereço">

                                <i class="fa-solid fa-trash"></i>

                            </button>

                        </div>

                    </div>

                    <div class="endereco-card-corpo">

                        <p class="endereco-linha-principal">
                            ${escaparHTML(enderecoCompleto)}
                        </p>

                        <p>${escaparHTML(cidadeEstado)}</p>

                        <p>CEP: ${escaparHTML(formatarCEP(dados.cep))}</p>

                    </div>

                    <div class="endereco-card-rodape">
                        <i class="fa-solid fa-circle-check"></i>
                        Endereço cadastrado na sua conta
                    </div>

                </article>
            `;

        }).join('');

    }

    // ==================================================
    // AÇÕES DOS CARDS
    // ==================================================

    listaEnderecos.addEventListener('click', async evento => {

        const botao = evento.target.closest('[data-acao]');

        if (!botao) return;

        const id = Number(botao.dataset.id);
        const acao = botao.dataset.acao;

        const endereco = enderecos.find(item =>
            Number(item.id) === id
        );

        if (!endereco) return;

        if (acao === 'editar') {
            abrirFormulario(endereco);
            return;
        }

        if (acao === 'remover') {

            const confirmar = window.confirm(
                'Deseja realmente desativar este endereço?'
            );

            if (!confirmar) return;

            botao.disabled = true;

            try {

                if (modoVisualizacao) {

                    enderecos = enderecos.filter(item =>
                        Number(item.id) !== id
                    );

                } else {

                    await api.desativarEndereco(id);

                }

                await carregarEnderecos();

                mostrarFeedback('Endereço desativado com sucesso.');

            } catch (erro) {

                mostrarFeedback(
                    erro.message || 'Não foi possível desativar o endereço.',
                    'erro'
                );

                botao.disabled = false;

            }

        }

    });

    // ==================================================
    // MÁSCARA DE CEP
    // ==================================================

    campos.cep.addEventListener('input', () => {

        let valor = campos.cep.value.replace(/\D/g, '').slice(0, 8);

        if (valor.length > 5) {
            valor = valor.replace(/^(\d{5})(\d+)/, '$1-$2');
        }

        campos.cep.value = valor;

        erros.cep.textContent = '';
        campos.cep.closest('.endereco-campo')?.classList.remove('invalido');

    });

    // ==================================================
    // UF
    // ==================================================

    campos.uf.addEventListener('input', () => {

        campos.uf.value = campos.uf.value
            .replace(/[^a-zA-Z]/g, '')
            .slice(0, 2)
            .toUpperCase();

        erros.uf.textContent = '';
        campos.uf.closest('.endereco-campo')?.classList.remove('invalido');

    });

    // ==================================================
    // GEOLOCALIZAÇÃO
    // ==================================================

    function obterLocalizacao() {

        if (!navigator.geolocation) {
            mostrarFeedback(
                'Seu navegador não oferece suporte à geolocalização.',
                'erro'
            );
            return;
        }

        btnObterLocalizacao.disabled = true;
        btnObterLocalizacao.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Obtendo localização...';

        navigator.geolocation.getCurrentPosition(

            posicao => {

                campos.latitude.value = posicao.coords.latitude;
                campos.longitude.value = posicao.coords.longitude;

                btnObterLocalizacao.disabled = false;
                btnObterLocalizacao.innerHTML =
                    '<i class="fa-solid fa-check"></i> Localização obtida';

                mostrarFeedback(
                    'Localização obtida. Ela será utilizada para este endereço quando o backend oferecer suporte ao armazenamento dessas coordenadas.'
                );

            },

            erro => {

                let mensagem = 'Não foi possível obter sua localização.';

                if (erro.code === erro.PERMISSION_DENIED) {
                    mensagem = 'Permissão de localização negada. Você pode continuar cadastrando o endereço manualmente.';
                } else if (erro.code === erro.POSITION_UNAVAILABLE) {
                    mensagem = 'Sua localização não está disponível no momento.';
                } else if (erro.code === erro.TIMEOUT) {
                    mensagem = 'A solicitação de localização demorou demais.';
                }

                mostrarFeedback(mensagem, 'erro');

                btnObterLocalizacao.disabled = false;
                btnObterLocalizacao.innerHTML =
                    '<i class="fa-solid fa-location-crosshairs"></i> Usar minha localização';

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }

        );

    }

    // ==================================================
    // NOTIFICAÇÕES
    // ==================================================

    function obterListaNotificacoes(resposta) {

        if (Array.isArray(resposta)) return resposta;

        if (Array.isArray(resposta?.dados)) return resposta.dados;

        if (Array.isArray(resposta?.notificacoes)) {
            return resposta.notificacoes;
        }

        return [];

    }

    function atualizarContadorNotificacoes() {

        const naoLidas = notificacoes.filter(item => !item.lida_em).length;

        indicadorNotificacoes.textContent = naoLidas > 9
            ? '9+'
            : naoLidas;

        indicadorNotificacoes.style.display =
            naoLidas > 0 ? 'flex' : 'none';

        totalNotificacoes.textContent =
            `${naoLidas} não ${naoLidas === 1 ? 'lida' : 'lidas'}`;

        btnMarcarTodasLidas.disabled = naoLidas === 0;

    }

    function formatarDataNotificacao(data) {

        if (!data) return '';

        const dataConvertida = new Date(data);

        if (Number.isNaN(dataConvertida.getTime())) return '';

        return dataConvertida.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });

    }

    function renderizarNotificacoes() {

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

                        <span class="notificacao-data">
                            <i class="fa-regular fa-clock"></i>
                            ${escaparHTML(formatarDataNotificacao(item.criada_em))}
                        </span>

                        <div class="notificacao-acoes">

                            ${!lida ? `
                                <button type="button"
                                    class="btn-notificacao-lida"
                                    data-notificacao-acao="lida"
                                    data-id="${escaparHTML(item.id)}">
                                    Marcar como lida
                                </button>
                            ` : '<span></span>'}

                            <button type="button"
                                class="btn-notificacao-excluir"
                                data-notificacao-acao="excluir"
                                data-id="${escaparHTML(item.id)}"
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

                notificacoes = notificacoesDemonstracao.map(item => ({ ...item }));

            } else {

                const resposta = await painelApi.buscarNotificacoesCliente();

                notificacoes = obterListaNotificacoes(resposta);

            }

            renderizarNotificacoes();

        } catch (erro) {

            listaNotificacoes.innerHTML = `
                <div class="notificacoes-vazio">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <p>Não foi possível carregar as notificações.</p>
                </div>
            `;

        }

    }

    async function marcarNotificacaoLida(id) {

        try {

            if (modoVisualizacao) {

                notificacoes = notificacoes.map(item =>
                    Number(item.id) === Number(id)
                        ? { ...item, lida_em: new Date().toISOString() }
                        : item
                );

            } else {

                await painelApi.marcarNotificacaoComoLida(id);

            }

            await carregarNotificacoes();

        } catch (erro) {

            mostrarFeedback(
                erro.message || 'Não foi possível atualizar a notificação.',
                'erro'
            );

        }

    }

    async function excluirNotificacao(id) {

        try {

            if (modoVisualizacao) {

                notificacoes = notificacoes.filter(item =>
                    Number(item.id) !== Number(id)
                );

            } else {

                await painelApi.excluirNotificacao(id);

            }

            await carregarNotificacoes();

        } catch (erro) {

            mostrarFeedback(
                erro.message || 'Não foi possível excluir a notificação.',
                'erro'
            );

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

            await carregarNotificacoes();

        } catch (erro) {

            mostrarFeedback(
                erro.message || 'Não foi possível atualizar as notificações.',
                'erro'
            );

        }

    }

    // ==================================================
    // EVENTOS DE NOTIFICAÇÕES
    // ==================================================

    btnNotificacoes.addEventListener('click', evento => {

        evento.stopPropagation();

        const aberto = !painelNotificacoes.hidden;

        painelNotificacoes.hidden = aberto;

        btnNotificacoes.setAttribute(
            'aria-expanded',
            String(!aberto)
        );

    });

    painelNotificacoes.addEventListener('click', async evento => {

        const botao = evento.target.closest('[data-notificacao-acao]');

        if (!botao) return;

        const id = Number(botao.dataset.id);
        const acao = botao.dataset.notificacaoAcao;

        if (acao === 'lida') {
            await marcarNotificacaoLida(id);
        }

        if (acao === 'excluir') {
            await excluirNotificacao(id);
        }

    });

    btnMarcarTodasLidas.addEventListener('click', marcarTodasLidas);

    document.addEventListener('click', evento => {

        if (
            !evento.target.closest('.notificacoes-wrapper') &&
            !painelNotificacoes.hidden
        ) {

            painelNotificacoes.hidden = true;
            btnNotificacoes.setAttribute('aria-expanded', 'false');

        }

    });

    // ==================================================
    // MENU MOBILE
    // ==================================================

    function fecharMenuMobile() {
        sidebar?.classList.remove('aberto');
    }

    btnMenuMobile?.addEventListener('click', () => {
        sidebar?.classList.toggle('aberto');
    });

    document.addEventListener('click', evento => {

        if (
            sidebar?.classList.contains('aberto') &&
            !evento.target.closest('#sidebar') &&
            !evento.target.closest('#btnMenuMobile')
        ) {
            fecharMenuMobile();
        }

    });

    document.addEventListener('keydown', evento => {

        if (evento.key === 'Escape') {

            fecharMenuMobile();

            painelNotificacoes.hidden = true;
            btnNotificacoes.setAttribute('aria-expanded', 'false');

        }

    });

    // ==================================================
    // SAIR DA CONTA
    // ==================================================

    document.querySelector('.btn-sair')?.addEventListener('click', () => {

        if (modoVisualizacao) {
            window.location.href = 'login.html';
            return;
        }

        if (painelApi?.encerrarSessao) {
            painelApi.encerrarSessao();
        }

        window.location.href = 'login.html';

    });

    // ==================================================
    // EVENTOS DO FORMULÁRIO
    // ==================================================

    btnNovoEndereco.addEventListener('click', () => {
        abrirFormulario();
    });

    btnFecharFormulario.addEventListener('click', fecharFormulario);

    btnCancelarEndereco.addEventListener('click', fecharFormulario);

    btnObterLocalizacao.addEventListener('click', obterLocalizacao);

    formulario.addEventListener('submit', salvarEndereco);

    // ==================================================
    // INICIALIZAÇÃO
    // ==================================================

    async function iniciar() {

        if (!api && !modoVisualizacao) {
            mostrarFeedback(
                'O módulo de endereços não foi carregado.',
                'erro'
            );
            return;
        }

        try {

            await carregarPerfil();

            if (modoVisualizacao) {
                enderecos = enderecosDemonstracao.map(item => ({ ...item }));
            }

            await carregarEnderecos();
            await carregarNotificacoes();

        } catch (erro) {

            mostrarFeedback(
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
