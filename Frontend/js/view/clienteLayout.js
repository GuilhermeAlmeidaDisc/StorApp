/* STORAPP — MENU RESPONSIVO COMPARTILHADO DA ÁREA DO CLIENTE */
document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar') || document.querySelector('.sidebar');
    const abrir = document.getElementById('btnMenuMobile');
    const fechar = document.getElementById('btnFecharSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const painelApi = window.painelClienteFetch;
    const nomeSidebar = document.getElementById('nomeClienteSidebar');
    const nomeHeader = document.getElementById('nomeClienteHeader');

    async function carregarNomeCliente() {
        if (new URLSearchParams(window.location.search).get('visualizar') === '1') return;
        if (!painelApi?.buscarPerfilCliente) return;

        try {
            const resposta = await painelApi.buscarPerfilCliente();
            const usuario = resposta?.usuario || resposta?.dados?.usuario ||
                resposta?.dados || resposta?.perfil || resposta;
            const nome = String(usuario?.nome || '').trim();
            if (!nome) return;

            if (nomeSidebar) nomeSidebar.textContent = nome;
            if (nomeHeader) nomeHeader.textContent = nome.split(/\\s+/)[0];
        } catch (erro) {
            console.warn('Não foi possível carregar o nome do cliente:', erro.message);
        }
    }

    carregarNomeCliente();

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
