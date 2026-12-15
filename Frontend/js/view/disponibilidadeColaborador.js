
document.addEventListener('DOMContentLoaded', () => {
    const $ = id => document.getElementById(id);
    const form = $('formDisponibilidade');
    const listaDias = [...document.querySelectorAll('input[name="dias"]')];
    const mensagem = $('mensagemFeedback');
    const visualizar = new URLSearchParams(location.search).get('visualizar') === '1';

    const diasMock = ['segunda', 'terca', 'quarta', 'quinta', 'sexta'];
    let diasAtuais = [];

    function exibirMensagem(texto, tipo = 'sucesso') {
        mensagem.textContent = texto;
        mensagem.className = `disponibilidade-feedback ${tipo}`;
        mensagem.hidden = false;
    }

    function atualizarResumo() {
        const total = listaDias.filter(input => input.checked).length;
        $('totalDiasDisponiveis').textContent = total;
        $('totalDiasIndisponiveis').textContent = 7 - total;
    }

    function atualizarSelecao(dias) {
        listaDias.forEach(input => {
            input.checked = dias.includes(input.value);
        });
        atualizarResumo();
    }

    function obterDiasSelecionados() {
        return listaDias.filter(input => input.checked).map(input => input.value);
    }

    function obterIdColaborador() {
        const usuario = JSON.parse(
            localStorage.getItem('usuario') ||
            sessionStorage.getItem('usuario') ||
            '{}'
        );

        const id = usuario.colaborador?.id || usuario.colaborador_id;

        if (!id || !Number.isSafeInteger(Number(id))) {
            throw new Error('Não foi possível identificar seu perfil de colaborador.');
        }

        return Number(id);
    }

    async function carregarDisponibilidade() {
        try {
            if (visualizar) {
                atualizarSelecao(diasMock);
                return;
            }

            const id = obterIdColaborador();
            const resposta = await disponibilidadeColaboradorFetch.listar(id);

            diasAtuais = (resposta.disponibilidades || []).map(item => item.dia_semana);
            atualizarSelecao(diasAtuais);
        } catch (erro) {
            exibirMensagem(erro.message, 'erro');
        }
    }

    listaDias.forEach(input => input.addEventListener('change', atualizarResumo));

    $('btnSelecionarTodos').addEventListener('click', () => {
        const todosSelecionados = listaDias.every(input => input.checked);
        atualizarSelecao(todosSelecionados ? [] : listaDias.map(input => input.value));
    });

    form.addEventListener('submit', async evento => {
        evento.preventDefault();

        const dias = obterDiasSelecionados();
        const botao = $('btnSalvarDisponibilidade');

        if (visualizar) {
            diasAtuais = dias;
            exibirMensagem('Disponibilidade atualizada no modo de visualização.');
            return;
        }

        botao.disabled = true;
        botao.textContent = 'Salvando...';

        try {
            await disponibilidadeColaboradorFetch.atualizar({ dias });
            diasAtuais = dias;
            exibirMensagem('Disponibilidade salva com sucesso.');
        } catch (erro) {
            exibirMensagem(erro.message, 'erro');
        } finally {
            botao.disabled = false;
            botao.textContent = 'Salvar disponibilidade';
        }
    });

    carregarDisponibilidade();
});
