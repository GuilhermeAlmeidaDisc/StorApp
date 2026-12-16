document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const estado = document.getElementById('estadoPerfil');
    const conteudo = document.getElementById('conteudoPerfil');
    const api = window.CONFIG?.API_URL;

    const demonstracoes = {
        'marcos-oliveira': {nome:'Marcos Oliveira', categoria:'Eletricista residencial', bio:'Instalações, manutenção e reparos elétricos residenciais.', nota:4.9, distancia:'2,4 km', preco:80, imagem:'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=700&q=80'},
        'ana-costa': {nome:'Ana Costa', categoria:'Limpeza residencial', bio:'Limpeza residencial, organização e limpeza pós-obra.', nota:4.8, distancia:'3,1 km', preco:120, imagem:'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=700&q=80'},
        'rafael-santos': {nome:'Rafael Santos', categoria:'Técnico de informática', bio:'Manutenção de computadores, formatação e redes.', nota:4.9, distancia:'4,6 km', preco:90, imagem:'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=700&q=80'},
        'carlos-mendes': {nome:'Carlos Mendes', categoria:'Pedreiro', bio:'Reformas, assentamento de pisos e revestimentos.', nota:4.6, distancia:'7,2 km', preco:150, imagem:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=700&q=80'},
        'juliana-lima': {nome:'Juliana Lima', categoria:'Designer gráfica', bio:'Identidade visual, logotipos e materiais digitais.', nota:4.7, distancia:'8,5 km', preco:100, imagem:'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=700&q=80'},
        'pedro-almeida': {nome:'Pedro Almeida', categoria:'Encanador', bio:'Reparos hidráulicos, vazamentos e instalações.', nota:4.5, distancia:'9,4 km', preco:75, imagem:'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=700&q=80'}
    };

    const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, caractere => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[caractere]));
    const moeda = valor => valor == null ? 'A combinar' : Number(valor).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
    const mostrar = perfil => {
        document.getElementById('perfilNome').textContent = perfil.nome_colaborador || perfil.nome || 'Profissional';
        document.getElementById('perfilLocalizacao').textContent = [perfil.cidade,perfil.uf].filter(Boolean).join(' - ') || perfil.distancia || 'Localização não informada';
        document.getElementById('perfilBio').textContent = perfil.bio || 'Este profissional ainda não adicionou uma apresentação.';
        const nota = Number(perfil.media_avaliacao ?? perfil.nota ?? 0);
        document.getElementById('perfilNota').innerHTML = `<i class="fa-solid fa-star"></i> ${nota ? nota.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1}) : 'Sem avaliações'} <small>avaliação média</small>`;
        document.getElementById('perfilSelo').hidden = !perfil.verificado;
        if (perfil.imagem) document.getElementById('perfilAvatar').innerHTML = `<img src="${escapar(perfil.imagem)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
        const servicos = perfil.servicos?.length ? perfil.servicos : perfil.categoria ? [{titulo:perfil.categoria,descricao:perfil.bio,preco:perfil.preco,tipo_preco:'fixo'}] : [];
        document.getElementById('listaServicos').innerHTML = servicos.length ? servicos.map(servico => `<article class="servico-item"><h3>${escapar(servico.titulo)}</h3><p>${escapar(servico.descricao || 'Consulte o profissional para mais detalhes.')}</p><span class="servico-preco">${servico.tipo_preco === 'orcamento' ? 'Sob orçamento' : moeda(servico.preco)}</span></article>`).join('') : '<p class="estado-vazio">Nenhum serviço ativo cadastrado.</p>';
        const avaliacoes = perfil.avaliacoes || [];
        document.getElementById('listaAvaliacoes').innerHTML = avaliacoes.length ? avaliacoes.map(item => `<article class="avaliacao-item"><div class="avaliacao-nota"><i class="fa-solid fa-star"></i> ${Number(item.nota).toLocaleString('pt-BR')}</div><p>${escapar(item.comentario || 'Avaliação sem comentário.')}</p></article>`).join('') : '<p class="estado-vazio">Este profissional ainda não recebeu avaliações.</p>';
        document.getElementById('avisoDemo').hidden = !perfil.demonstrativo;
        conteudo.hidden = false;
        estado.hidden = true;
    };

    try {
        const id = params.get('id');
        const demo = params.get('demo');
        if (id && /^\d+$/.test(id)) {
            if (!api) throw new Error('Endereço da API não configurado.');
            const resposta = await fetch(`${api}/colaboradores/${encodeURIComponent(id)}`);
            const dados = await resposta.json();
            if (!resposta.ok) throw new Error(dados.mensagem || 'Não foi possível carregar o perfil.');
            mostrar(dados.colaborador);
        } else if (demo && demonstracoes[demo]) {
            mostrar({...demonstracoes[demo], demonstrativo:true});
        } else {
            throw new Error('Perfil não encontrado. Volte à página de serviços e escolha um profissional.');
        }
    } catch (erro) {
        estado.textContent = erro.message || 'Ocorreu um erro ao carregar o perfil.';
    }
});
