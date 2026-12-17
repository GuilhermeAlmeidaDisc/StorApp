
document.addEventListener('DOMContentLoaded', () => {

    // =========================================
    // ELEMENTOS
    // =========================================

    const menuToggle = document.getElementById('headerMenuToggle');
    const headerNav = document.getElementById('headerNav');

    if (!menuToggle || !headerNav) return;

    const iconeMenu = menuToggle.querySelector('i');

    function atualizarAcoesAutenticacao() {
        const acoes = document.querySelector('.header-actions');
        if (!acoes) return;

        let sessao = null;
        for (const armazenamento of [localStorage, sessionStorage]) {
            const token = armazenamento.getItem('token');
            const usuarioTexto = armazenamento.getItem('usuario');
            if (!token || !usuarioTexto) continue;
            try {
                const usuario = JSON.parse(usuarioTexto);
                if (['cliente', 'colaborador', 'admin'].includes(usuario?.tipo)) {
                    sessao = usuario;
                    break;
                }
            } catch (erro) {
                continue;
            }
        }

        if (!sessao) return;

        acoes.querySelector('.btn-entrar')?.remove();
        acoes.querySelector('.btn-cadastrar')?.remove();
        acoes.querySelector('.btn-painel')?.remove();

        const destinos = {
            cliente: 'painel-cliente.html',
            colaborador: 'painel-colaborador.html',
            admin: 'painel-administrativo.html'
        };
        const botaoPainel = document.createElement('a');
        botaoPainel.href = destinos[sessao.tipo];
        botaoPainel.className = 'btn-painel';
        botaoPainel.innerHTML = '<i class="fa-solid fa-gauge-high" aria-hidden="true"></i> Meu painel';
        acoes.insertBefore(botaoPainel, menuToggle);
    }

    // =========================================
    // ABRIR E FECHAR MENU
    // =========================================

    function alterarMenu(aberto) {

        headerNav.classList.toggle('ativo', aberto);

        menuToggle.setAttribute(
            'aria-expanded',
            String(aberto)
        );

        menuToggle.setAttribute(
            'aria-label',
            aberto ? 'Fechar menu' : 'Abrir menu'
        );

        if (iconeMenu) {
            iconeMenu.classList.toggle('fa-bars', !aberto);
            iconeMenu.classList.toggle('fa-xmark', aberto);
        }

    }

    // =========================================
    // BOTÃO DO MENU
    // =========================================

    menuToggle.addEventListener('click', evento => {

        evento.stopPropagation();

        const aberto = headerNav.classList.contains('ativo');

        alterarMenu(!aberto);

    });

    // =========================================
    // FECHAR AO CLICAR EM UM LINK
    // =========================================

    const linksMenu = headerNav.querySelectorAll('a');

    linksMenu.forEach(link => {

        link.addEventListener('click', () => {

            alterarMenu(false);

        });

    });

    // =========================================
    // FECHAR AO CLICAR FORA
    // =========================================

    document.addEventListener('click', evento => {

        const clicouNoMenu = headerNav.contains(evento.target);
        const clicouNoBotao = menuToggle.contains(evento.target);

        if (!clicouNoMenu && !clicouNoBotao) {
            alterarMenu(false);
        }

    });

    // =========================================
    // FECHAR COM ESC
    // =========================================

    document.addEventListener('keydown', evento => {

        if (evento.key === 'Escape') {
            alterarMenu(false);
        }

    });

    // =========================================
    // FECHAR AO VOLTAR PARA DESKTOP
    // =========================================

    window.addEventListener('resize', () => {

        if (window.innerWidth > 850) {
            alterarMenu(false);
        }

    });

    // =========================================
    // ESTADO INICIAL
    // =========================================

    alterarMenu(false);
    atualizarAcoesAutenticacao();

});
