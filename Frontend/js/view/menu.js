
document.addEventListener('DOMContentLoaded', () => {

    // =========================================
    // ELEMENTOS
    // =========================================

    const menuToggle = document.getElementById('headerMenuToggle');
    const headerNav = document.getElementById('headerNav');

    if (!menuToggle || !headerNav) return;

    const iconeMenu = menuToggle.querySelector('i');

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

});
