
document.addEventListener('DOMContentLoaded', () => {

    const api = window.favoritosFetch;
    const painelApi = window.painelClienteFetch;

    if (!api || !painelApi) {
        console.error('Os arquivos Fetch não foram carregados.');
        return;
    }

    // ======================================================
    // ELEMENTOS
    // ======================================================

    const listaFavoritos = document.getElementById('listaFavoritos');
    const totalFavoritos = document.getElementById('totalFavoritos');

    const nomeClienteHeader = document.getElementById('nomeClienteHeader');
    const nomeClienteSidebar = document.getElementById('nomeClienteSidebar');

    const btnMenuMobile = document.getElementById('btnMenuMobile');
    const sidebar = document.querySelector('.sidebar');
    const btnSair = document.getElementById('btnSair');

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

    function obterIniciais(nome) {
        return String(nome || 'Profissional')
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(palavra => palavra.charAt(0).toUpperCase())
            .join('');
    }

    function formatarAvaliacao(valor) {
        const nota = Number(valor);

        if (!Number.isFinite(nota) || nota <= 0) {
            return 'Sem avaliações';
        }

        return nota.toLocaleString('pt-BR', {
            minimumFractionDigits: 1,
            maximumFractionDigits: 2
        });
    }

    function exibirCarregamento() {
        listaFavoritos.innerHTML = `
            <div class="favoritos-carregando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Carregando seus favoritos...</p>
            </div>
        `;
    }

    function atualizarTotal(total) {
        if (totalFavoritos) {
            totalFavoritos.textContent = total;
        }
    }

    // ======================================================
    // PERFIL DO CLIENTE
    // ======================================================

    async function carregarPerfil() {
        const resultado = await painelApi.buscarPerfilCliente();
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
    }

    // ======================================================
    // ESTADO VAZIO
    // ======================================================

    function exibirFavoritosVazios() {
        listaFavoritos.innerHTML = `
            <div class="favoritos-vazio">

                <i class="fa-regular fa-heart"></i>

                <h3>Você ainda não tem favoritos</h3>

                <p>
                    Salve os profissionais que despertarem seu interesse
                    para encontrá-los facilmente depois.
                </p>

                <a href="servicos.html">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    Encontrar profissionais
                </a>

            </div>
        `;
    }

    // ======================================================
    // CARD DO PROFISSIONAL
    // ======================================================

    function criarCardFavorito(profissional) {
        const id = profissional.colaborador_id;

        const nome = profissional.nome || 'Profissional';

        const cidade = profissional.cidade || 'Cidade não informada';
        const uf = profissional.uf || '';

        const localizacao = uf
            ? `${cidade} - ${uf}`
            : cidade;

        const avaliacao = formatarAvaliacao(
            profissional.media_avaliacao
        );

        const verificado = Boolean(profissional.verificado);

        return `
            <article class="favorito-card"
                data-id="${escaparHTML(id)}">

                <div class="favorito-card-topo">

                    <div class="favorito-avatar">
                        ${escaparHTML(obterIniciais(nome))}
                    </div>

                    <div class="favorito-identificacao">

                        <h3>${escaparHTML(nome)}</h3>

                        ${verificado ? `
                            <span class="favorito-verificado">
                                <i class="fa-solid fa-circle-check"></i>
                                Profissional verificado
                            </span>
                        ` : ''}

                    </div>

                </div>

                <div class="favorito-avaliacao">

                    <i class="fa-solid fa-star"></i>

                    <strong>${escaparHTML(avaliacao)}</strong>

                    <span>Avaliação média</span>

                </div>

                <div class="favorito-localizacao">

                    <i class="fa-solid fa-location-dot"></i>

                    <span>${escaparHTML(localizacao)}</span>

                </div>

                <div class="favorito-acoes">

                    <a href="colaborador.html?id=${encodeURIComponent(id)}"
                        class="btn-ver-profissional">
                        <i class="fa-solid fa-user"></i>
                        Ver profissional
                    </a>

                    <button type="button"
                        class="btn-remover-favorito"
                        data-acao="remover"
                        data-id="${escaparHTML(id)}">

                        <i class="fa-solid fa-heart-crack"></i>
                        Remover

                    </button>

                </div>

            </article>
        `;
    }

    // ======================================================
    // LISTAR FAVORITOS
    // ======================================================

    async function carregarFavoritos() {
        exibirCarregamento();

        try {
            const resultado = await api.buscarFavoritos();

            const favoritos =
                resultado.dados ??
                resultado.favoritos;

            if (!Array.isArray(favoritos)) {
                throw new Error(
                    'O servidor retornou uma lista de favoritos inválida.'
                );
            }

            atualizarTotal(favoritos.length);

            if (favoritos.length === 0) {
                exibirFavoritosVazios();
                return;
            }

            listaFavoritos.innerHTML = favoritos
                .map(criarCardFavorito)
                .join('');

        } catch (erro) {
            console.error('Erro ao carregar favoritos:', erro);

            atualizarTotal(0);

            listaFavoritos.innerHTML = `
                <div class="favoritos-erro">

                    <i class="fa-solid fa-circle-exclamation"></i>

                    <p>
                        ${escaparHTML(
                            erro.message ||
                            'Não foi possível carregar seus favoritos.'
                        )}
                    </p>

                </div>
            `;
        }
    }

    // ======================================================
    // REMOVER FAVORITO
    // ======================================================

    async function controlarRemocaoFavorito(evento) {
        const botao = evento.target.closest('[data-acao="remover"]');

        if (!botao) return;

        const colaboradorId = botao.dataset.id;

        if (!colaboradorId) return;

        const confirmar = window.confirm(
            'Deseja realmente remover este profissional dos seus favoritos?'
        );

        if (!confirmar) return;

        botao.disabled = true;

        try {
            await api.removerFavorito(colaboradorId);

            const card = botao.closest('.favorito-card');

            if (card) {
                card.remove();
            }

            const quantidadeAtual =
                listaFavoritos.querySelectorAll('.favorito-card').length;

            atualizarTotal(quantidadeAtual);

            if (quantidadeAtual === 0) {
                exibirFavoritosVazios();
            }

        } catch (erro) {
            console.error('Erro ao remover favorito:', erro);

            alert(
                erro.message ||
                'Não foi possível remover o profissional dos favoritos.'
            );

            botao.disabled = false;
        }
    }

    // ======================================================
    // MENU MOBILE
    // ======================================================

    function controlarMenuMobile() {
        if (!btnMenuMobile || !sidebar) return;

        btnMenuMobile.addEventListener('click', () => {
            const aberto = sidebar.classList.toggle('aberto');

            btnMenuMobile.setAttribute(
                'aria-expanded',
                String(aberto)
            );
        });

        document.addEventListener('click', evento => {
            if (
                sidebar.classList.contains('aberto') &&
                !sidebar.contains(evento.target) &&
                !btnMenuMobile.contains(evento.target)
            ) {
                sidebar.classList.remove('aberto');

                btnMenuMobile.setAttribute(
                    'aria-expanded',
                    'false'
                );
            }
        });

        sidebar.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                sidebar.classList.remove('aberto');

                btnMenuMobile.setAttribute(
                    'aria-expanded',
                    'false'
                );
            });
        });
    }

    // ======================================================
    // ENCERRAR SESSÃO
    // ======================================================

    function controlarLogout() {
        if (!btnSair) return;

        btnSair.addEventListener('click', () => {
            painelApi.encerrarSessao();

            window.location.href = 'login.html';
        });
    }

    // ======================================================
    // INICIALIZAÇÃO
    // ======================================================

    async function iniciarPagina() {
        try {
            painelApi.obterSessao();

            controlarMenuMobile();
            controlarLogout();

            listaFavoritos.addEventListener(
                'click',
                controlarRemocaoFavorito
            );

            await carregarPerfil();
            await carregarFavoritos();

        } catch (erro) {
            console.error('Erro ao inicializar favoritos:', erro);

            if (
                erro.message.includes('sessão') ||
                erro.message.includes('exclusiva')
            ) {
                painelApi.encerrarSessao();

                window.location.href = 'login.html';
                return;
            }

            listaFavoritos.innerHTML = `
                <div class="favoritos-erro">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <p>Não foi possível carregar a página.</p>
                </div>
            `;
        }
    }

    iniciarPagina();

});
