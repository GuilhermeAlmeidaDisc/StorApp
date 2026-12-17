document.addEventListener('DOMContentLoaded', async () => {
    const formBusca = document.getElementById('formBuscaServicos');
    const campoBusca = document.getElementById('campoBusca');
    const filtroCategoria = document.getElementById('filtroCategoria');
    const filtroAvaliacao = document.getElementById('filtroAvaliacao');
    const filtroDistancia = document.getElementById('filtroDistancia');
    const filtroDisponivel = document.getElementById('filtroDisponivel');
    const listaProfissionais = document.getElementById('listaProfissionais');
    const contadorResultados = document.getElementById('contadorResultados');
    const estadoVazio = document.getElementById('estadoVazio');
    const categorias = document.querySelectorAll('.category-card');
    let profissionais = [];

    if (!formBusca || !campoBusca || !filtroCategoria || !filtroAvaliacao ||
        !listaProfissionais || !contadorResultados || !estadoVazio) {
        console.error('Elementos da página de serviços não encontrados.');
        return;
    }

    function normalizarTexto(texto) {
        return String(texto || '').normalize('NFD')
            .replace(/[\\u0300-\\u036f]/g, '').toLowerCase().trim();
    }

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[caractere]));
    }

    function formatarPreco(servicos) {
        const valores = servicos.filter(servico =>
            servico.tipo_preco !== 'orcamento' && Number.isFinite(Number(servico.preco))
        ).map(servico => Number(servico.preco));

        if (!valores.length) return 'Sob orçamento';
        return Number(Math.min(...valores)).toLocaleString('pt-BR', {
            style: 'currency', currency: 'BRL'
        });
    }

    function agruparPorProfissional(servicos) {
        const grupos = new Map();

        servicos.forEach(servico => {
            const id = String(servico.colaborador_id);
            if (!grupos.has(id)) {
                grupos.set(id, {
                    id,
                    nome: servico.nome_colaborador || 'Profissional StorAPP',
                    avaliacao: Number(servico.media_avaliacao) || 0,
                    cidade: servico.cidade || '',
                    uf: servico.uf || '',
                    servicos: []
                });
            }
            grupos.get(id).servicos.push(servico);
        });

        return Array.from(grupos.values());
    }

    function renderizarCards(lista) {
        if (!lista.length) {
            listaProfissionais.innerHTML = '';
            estadoVazio.style.display = 'block';
            return;
        }

        estadoVazio.style.display = 'none';
        listaProfissionais.innerHTML = lista.map(profissional => {
            const servicos = profissional.servicos;
            const categorias = [...new Set(servicos.map(servico => servico.categoria).filter(Boolean))];
            const titulos = servicos.map(servico => servico.titulo).filter(Boolean);
            const descricao = servicos.find(servico => servico.descricao)?.descricao ||
                'Confira os serviços oferecidos por este profissional.';
            const categoriaTexto = categorias.join(' · ') || 'Serviços profissionais';
            const local = [profissional.cidade, profissional.uf].filter(Boolean).join(' - ') || 'Localização não informada';
            const avaliacao = profissional.avaliacao > 0
                ? profissional.avaliacao.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                : 'Sem avaliações';

            return `<article class="professional-card"
                data-colaborador-id="${escaparHTML(profissional.id)}"
                data-categoria="${escaparHTML(categorias.join('|'))}"
                data-avaliacao="${profissional.avaliacao}"
                data-nome="${escaparHTML([profissional.nome, ...titulos, categoriaTexto, local].join(' '))">
                <div class="professional-photo professional-photo-placeholder">
                    <span class="professional-avatar"><i class="fa-solid fa-user"></i></span>
                    <span class="photo-tag">Perfil cadastrado</span>
                    <button class="favorite-button" type="button" aria-label="Favoritar profissional" aria-pressed="false">
                        <i class="fa-regular fa-heart"></i>
                    </button>
                </div>
                <div class="professional-info">
                    <div class="professional-top">
                        <div>
                            <h3 class="professional-name">${escaparHTML(profissional.nome)}</h3>
                            <p class="professional-category">${escaparHTML(categoriaTexto)}</p>
                        </div>
                        <div class="rating"><i class="fa-solid fa-star"></i> ${escaparHTML(avaliacao)}</div>
                    </div>
                    <div class="professional-details">
                        <span><i class="fa-solid fa-location-dot"></i> ${escaparHTML(local)}</span>
                        <span><i class="fa-solid fa-briefcase"></i> ${servicos.length} ${servicos.length === 1 ? 'serviço' : 'serviços'}</span>
                    </div>
                    <p class="professional-description">${escaparHTML(descricao)}</p>
                    <div class="professional-footer">
                        <div><p class="price-label">Preço inicial</p><p class="price">${escaparHTML(formatarPreco(servicos))}</p></div>
                        <button class="btn-profile" type="button" data-colaborador-id="${escaparHTML(profissional.id)}">
                            Ver perfil <i class="fa-solid fa-arrow-right"></i>
                        </button>
                    </div>
                </div>
            </article>`;
        }).join('');
    }

    function filtrarProfissionais() {
        const busca = normalizarTexto(campoBusca.value);
        const categoriaSelecionada = filtroCategoria.value;
        const avaliacaoMinima = Number(filtroAvaliacao.value) || 0;

        const filtrados = profissionais.filter(profissional => {
            const cardTexto = normalizarTexto([
                profissional.nome,
                profissional.cidade,
                profissional.uf,
                ...profissional.servicos.map(servico => [servico.titulo, servico.descricao, servico.categoria].join(' '))
            ].join(' '));
            const categoriasDoProfissional = profissional.servicos.map(servico => servico.categoria);
            return (!busca || cardTexto.includes(busca)) &&
                (!categoriaSelecionada || categoriasDoProfissional.includes(categoriaSelecionada)) &&
                profissional.avaliacao >= avaliacaoMinima;
        });

        renderizarCards(filtrados);
        contadorResultados.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${filtrados.length} ${filtrados.length === 1 ? 'profissional encontrado' : 'profissionais encontrados'}`;
    }

    function atualizarCategoriaVisual() {
        categorias.forEach(card => card.classList.toggle('active', card.dataset.categoria === filtroCategoria.value));
    }

    campoBusca.addEventListener('input', filtrarProfissionais);
    filtroCategoria.addEventListener('change', () => {
        atualizarCategoriaVisual();
        filtrarProfissionais();
    });
    filtroAvaliacao.addEventListener('change', filtrarProfissionais);

    formBusca.addEventListener('submit', evento => {
        evento.preventDefault();
        filtrarProfissionais();
        document.getElementById('profissionais')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    categorias.forEach(card => card.addEventListener('click', () => {
        filtroCategoria.value = filtroCategoria.value === card.dataset.categoria ? '' : card.dataset.categoria;
        atualizarCategoriaVisual();
        filtrarProfissionais();
        document.getElementById('profissionais')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    listaProfissionais.addEventListener('click', evento => {
        const favorito = evento.target.closest('.favorite-button');
        if (favorito) {
            const ativo = favorito.classList.toggle('favorited');
            favorito.querySelector('i')?.classList.toggle('fa-solid', ativo);
            favorito.querySelector('i')?.classList.toggle('fa-regular', !ativo);
            favorito.setAttribute('aria-pressed', String(ativo));
            return;
        }

        const botaoPerfil = evento.target.closest('.btn-profile');
        if (botaoPerfil) {
            const id = botaoPerfil.dataset.colaboradorId;
            if (id && /^\\d+$/.test(id)) {
                window.location.href = `perfil-profissional.html?id=${encodeURIComponent(id)}`;
            }
        }
    });

    // A API pública ainda não informa distância nem disponibilidade em tempo real.
    if (filtroDistancia) filtroDistancia.disabled = true;
    if (filtroDisponivel) filtroDisponivel.disabled = true;

    try {
        const apiUrl = window.CONFIG?.API_URL;
        if (!apiUrl) throw new Error('URL da API não configurada.');

        const resposta = await fetch(`${apiUrl}/servicos?limite=100`);
        if (!resposta.ok) throw new Error(`Falha ao buscar serviços (HTTP ${resposta.status}).`);

        const dados = await resposta.json();
        const servicos = Array.isArray(dados.servicos) ? dados.servicos : [];
        profissionais = agruparPorProfissional(servicos);
        filtrarProfissionais();
    } catch (erro) {
        console.error('Erro ao carregar profissionais do banco:', erro);
        listaProfissionais.innerHTML = '';
        contadorResultados.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Não foi possível carregar os profissionais';
        estadoVazio.querySelector('h3').textContent = 'Não foi possível carregar os profissionais';
        estadoVazio.querySelector('p').textContent = 'Verifique sua conexão e tente novamente.';
        estadoVazio.style.display = 'block';
    }
});
