
document.addEventListener('DOMContentLoaded', () => {

    // =========================================
    // ELEMENTOS
    // =========================================

    const formBusca = document.getElementById('formBuscaServicos');
    const campoBusca = document.getElementById('campoBusca');
    const campoLocalizacao = document.getElementById('campoLocalizacao');

    const filtroCategoria = document.getElementById('filtroCategoria');
    const filtroAvaliacao = document.getElementById('filtroAvaliacao');
    const filtroDistancia = document.getElementById('filtroDistancia');
    const filtroDisponivel = document.getElementById('filtroDisponivel');

    const listaProfissionais = document.getElementById('listaProfissionais');
    const contadorResultados = document.getElementById('contadorResultados');
    const estadoVazio = document.getElementById('estadoVazio');

    const categorias = document.querySelectorAll('.category-card');
    const cards = document.querySelectorAll('.professional-card');

    // =========================================
    // VALIDAR ELEMENTOS
    // =========================================

    if (
        !formBusca ||
        !campoBusca ||
        !filtroCategoria ||
        !filtroAvaliacao ||
        !filtroDistancia ||
        !filtroDisponivel ||
        !listaProfissionais ||
        !contadorResultados ||
        !estadoVazio
    ) {
        console.error('Não foi possível inicializar os filtros da página de serviços.');
        return;
    }

    // =========================================
    // NORMALIZAR TEXTO
    // =========================================

    function normalizarTexto(texto) {
        return String(texto || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    // =========================================
    // FILTRAR PROFISSIONAIS
    // =========================================

    function filtrarProfissionais() {

        const busca = normalizarTexto(campoBusca.value);
        const categoriaSelecionada = filtroCategoria.value;
        const avaliacaoMinima = Number(filtroAvaliacao.value);
        const distanciaMaxima = Number(filtroDistancia.value);
        const somenteDisponiveis = filtroDisponivel.checked;

        let quantidadeEncontrada = 0;

        cards.forEach(card => {

            const categoria = card.dataset.categoria;
            const avaliacao = Number(card.dataset.avaliacao);
            const distancia = Number(card.dataset.distancia);
            const disponivel = card.dataset.disponivel === 'true';
            const nome = normalizarTexto(card.dataset.nome);

            const correspondeBusca =
                !busca || nome.includes(busca);

            const correspondeCategoria =
                !categoriaSelecionada ||
                categoria === categoriaSelecionada;

            const correspondeAvaliacao =
                avaliacao >= avaliacaoMinima;

            const correspondeDistancia =
                distancia <= distanciaMaxima;

            const correspondeDisponibilidade =
                !somenteDisponiveis || disponivel;

            const visivel =
                correspondeBusca &&
                correspondeCategoria &&
                correspondeAvaliacao &&
                correspondeDistancia &&
                correspondeDisponibilidade;

            card.hidden = !visivel;

            if (visivel) {
                quantidadeEncontrada++;
            }

        });

        // Atualizar contador

        contadorResultados.innerHTML = `
            <i class="fa-solid fa-circle-check"></i>
            ${quantidadeEncontrada} ${
                quantidadeEncontrada === 1
                    ? 'profissional encontrado'
                    : 'profissionais encontrados'
            }
        `;

        // Mostrar estado vazio

        estadoVazio.style.display =
            quantidadeEncontrada === 0 ? 'block' : 'none';

    }

    // =========================================
    // BUSCA
    // =========================================

    campoBusca.addEventListener('input', filtrarProfissionais);

    formBusca.addEventListener('submit', evento => {

        evento.preventDefault();

        filtrarProfissionais();

        document.getElementById('profissionais').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

    });

    // =========================================
    // FILTROS
    // =========================================

    filtroCategoria.addEventListener('change', () => {

        atualizarCategoriaVisual();
        filtrarProfissionais();

    });

    filtroAvaliacao.addEventListener('change', filtrarProfissionais);
    filtroDistancia.addEventListener('change', filtrarProfissionais);
    filtroDisponivel.addEventListener('change', filtrarProfissionais);

    // =========================================
    // CARDS DE CATEGORIA
    // =========================================

    function atualizarCategoriaVisual() {

        categorias.forEach(card => {

            const categoria = card.dataset.categoria;

            card.classList.toggle(
                'active',
                categoria === filtroCategoria.value
            );

        });

    }

    categorias.forEach(card => {

        card.addEventListener('click', () => {

            const categoria = card.dataset.categoria;

            if (filtroCategoria.value === categoria) {
                filtroCategoria.value = '';
            } else {
                filtroCategoria.value = categoria;
            }

            atualizarCategoriaVisual();
            filtrarProfissionais();

            document.getElementById('profissionais').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

        });

    });

    // =========================================
    // FAVORITOS
    // =========================================

    const botoesFavoritos = document.querySelectorAll('.favorite-button');

    botoesFavoritos.forEach(botao => {

        botao.addEventListener('click', () => {

            const icone = botao.querySelector('i');

            if (!icone) return;

            const favoritado = botao.classList.toggle('favorited');

            icone.classList.toggle('fa-solid', favoritado);
            icone.classList.toggle('fa-regular', !favoritado);

            botao.setAttribute(
                'aria-pressed',
                String(favoritado)
            );

        });

    });

    // =========================================
    // PERFIL DO PROFISSIONAL
    // =========================================

    listaProfissionais.addEventListener('click', evento => {
        const botao = evento.target.closest('.btn-profile');
        if (!botao) return;

        const card = botao.closest('.professional-card');
        const colaboradorId = botao.dataset.colaboradorId || card?.dataset.colaboradorId;

        if (colaboradorId && /^\\d+$/.test(colaboradorId)) {
            window.location.href = `perfil-profissional.html?id=${encodeURIComponent(colaboradorId)}`;
            return;
        }

        const demonstracao = botao.dataset.demo;
        if (demonstracao) {
            window.location.href = `perfil-profissional.html?demo=${encodeURIComponent(demonstracao)}`;
        }
    });

    // =========================================
    // LOCALIZAÇÃO
    // =========================================

    if (campoLocalizacao) {

        campoLocalizacao.addEventListener('input', () => {

            // A localização ainda não está conectada
            // ao sistema de busca geográfica do backend.

        });

    }

    // =========================================
    // INICIALIZAÇÃO
    // =========================================

    filtrarProfissionais();

});
