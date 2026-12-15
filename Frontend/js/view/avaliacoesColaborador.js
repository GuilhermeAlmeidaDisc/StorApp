document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const lista = $('listaAvaliacoes');
    const filtroNota = $('filtroNota');
    const ordenacao = $('ordenacaoAvaliacoes');
    const visualizar = new URLSearchParams(location.search).get('visualizar') === '1';

    let avaliacoes = [];

    const exemplos = [
        { id: 1, cliente_id: 12, nota: 5, comentario: 'Excelente profissional! Serviço muito bem feito e atendimento impecável.', criado_em: '2026-12-10' },
        { id: 2, cliente_id: 18, nota: 4, comentario: 'Gostei bastante do resultado. Recomendo!', criado_em: '2026-12-08' },
        { id: 3, cliente_id: 25, nota: 5, comentario: 'Muito atencioso e pontual. Fiquei bastante satisfeito.', criado_em: '2026-12-05' },
        { id: 4, cliente_id: 31, nota: 3, comentario: 'O serviço foi realizado, mas poderia ter sido melhor.', criado_em: '2026-12-02' }
    ];

    function exibirMensagem(texto, tipo = 'erro') {
        const elemento = $('mensagemFeedback');
        elemento.textContent = texto;
        elemento.className = `avaliacoes-feedback ${tipo}`;
        elemento.hidden = false;
    }

    function formatarData(data) {
        if (!data) return 'Data não informada';

        const dataValida = new Date(data);
        if (Number.isNaN(dataValida.getTime())) return 'Data não informada';

        return dataValida.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
    }

    function obterIdColaborador(perfil) {
        const usuario = perfil?.usuario || perfil?.dados?.usuario || perfil;
        const colaborador = perfil?.colaborador || perfil?.dados?.colaborador || usuario?.colaborador;

        const id = colaborador?.id || usuario?.colaborador_id;

        if (!Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
            throw new Error('Não foi possível identificar seu perfil de colaborador.');
        }

        return Number(id);
    }

    function atualizarResumo() {
        const total = avaliacoes.length;
        const media = total
            ? avaliacoes.reduce((soma, item) => soma + Number(item.nota), 0) / total
            : 0;

        $('mediaAvaliacao').textContent = media.toFixed(1).replace('.', ',');
        $('totalAvaliacoes').textContent = total === 1
            ? '1 avaliação recebida'
            : `${total} avaliações recebidas`;

        $('estrelasMedia').innerHTML = Array.from({ length: 5 }, (_, i) =>
            `<i class="${i < Math.round(media) ? 'fas' : 'far'} fa-star"></i>`
        ).join('');

        for (let nota = 1; nota <= 5; nota++) {
            const quantidade = avaliacoes.filter(item => Number(item.nota) === nota).length;
            $(`quantidadeNota${nota}`).textContent = quantidade;
            $(`barraNota${nota}`).style.width = total ? `${quantidade / total * 100}%` : '0%';
        }
    }

    function renderizarAvaliacoes() {
        const notaSelecionada = filtroNota.value;
        const ordem = ordenacao.value;

        let resultado = avaliacoes.filter(item =>
            notaSelecionada === 'todas' || Number(item.nota) === Number(notaSelecionada)
        );

        resultado.sort((a, b) => {
            if (ordem === 'antigas') return new Date(a.criado_em) - new Date(b.criado_em);
            if (ordem === 'maiores') return Number(b.nota) - Number(a.nota);
            if (ordem === 'menores') return Number(a.nota) - Number(b.nota);
            return new Date(b.criado_em) - new Date(a.criado_em);
        });

        $('avaliacoesVazio').hidden = resultado.length > 0;
        lista.hidden = resultado.length === 0;

        if (!resultado.length) {
            lista.innerHTML = '';
            return;
        }

        lista.innerHTML = resultado.map(item => `
            <article class="avaliacao-item">
                <div class="avaliacao-item-cabecalho">
                    <div class="avaliacao-cliente">
                        <div class="avaliacao-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div>
                            <strong>Cliente #${Number(item.cliente_id) || '—'}</strong>
                            <span>${formatarData(item.criado_em)}</span>
                        </div>
                    </div>

                    <div class="avaliacao-item-nota" aria-label="${Number(item.nota)} de 5 estrelas">
                        ${Array.from({ length: 5 }, (_, i) =>
                            `<i class="${i < Number(item.nota) ? 'fas' : 'far'} fa-star"></i>`
                        ).join('')}
                        <strong>${Number(item.nota)}/5</strong>
                    </div>
                </div>

                ${item.comentario
                    ? `<p class="avaliacao-comentario">${escaparHTML(item.comentario)}</p>`
                    : '<p class="avaliacao-comentario">O cliente não deixou um comentário.</p>'
                }
            </article>
        `).join('');
    }

    function escaparHTML(texto) {
        return String(texto).replace(/[&<>"']/g, caractere => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[caractere]);
    }

    async function carregarAvaliacoes() {
        try {
            if (visualizar) {
                avaliacoes = exemplos;
            } else {
                const perfil = await painelColaboradorFetch.buscarPerfilColaborador();
                const id = obterIdColaborador(perfil);
                const resposta = await avaliacoesColaboradorFetch.listar(id);
                avaliacoes = resposta.avaliacoes || [];
            }

            atualizarResumo();
            renderizarAvaliacoes();
        } catch (erro) {
            lista.innerHTML = '';
            $('avaliacoesVazio').hidden = true;
            exibirMensagem(erro.message);
        }
    }

    filtroNota.addEventListener('change', renderizarAvaliacoes);
    ordenacao.addEventListener('change', renderizarAvaliacoes);

    carregarAvaliacoes();
});
