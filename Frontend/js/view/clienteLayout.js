/* STORAPP — MENU RESPONSIVO COMPARTILHADO DA ÁREA DO CLIENTE */
document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar') || document.querySelector('.sidebar');
    const abrir = document.getElementById('btnMenuMobile');
    const fechar = document.getElementById('btnFecharSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (!sidebar || !abrir) return;

    const fecharMenu = () => {
        sidebar.classList.remove('aberto');
        overlay?.classList.remove('ativo');
        document.body.classList.remove('sidebar-aberta');
        abrir.setAttribute('aria-expanded', 'false');
    };
    const abrirMenu = () => {
        sidebar.classList.add('aberto');
        overlay?.classList.add('ativo');
        document.body.classList.add('sidebar-aberta');
        abrir.setAttribute('aria-expanded', 'true');
    };

    abrir.addEventListener('click', () => sidebar.classList.contains('aberto') ? fecharMenu() : abrirMenu());
    fechar?.addEventListener('click', fecharMenu);
    overlay?.addEventListener('click', fecharMenu);
    sidebar.querySelectorAll('a').forEach(link => link.addEventListener('click', fecharMenu));
    document.addEventListener('keydown', evento => { if (evento.key === 'Escape') fecharMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) fecharMenu(); });
});
