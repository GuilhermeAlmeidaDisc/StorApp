document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const estado = document.getElementById('estadoPerfil');
    const conteudo = document.getElementById('conteudoPerfil');
    const api = window.CONFIG?.API_URL;

    const botaoContratacaoOriginal = document.querySelector('.btn-contato');

    function obterSessaoCliente() {
        for (const armazenamento of [localStorage, sessionStorage]) {
            const token = armazenamento.getItem('token');
            const usuarioTexto = armazenamento.getItem('usuario');
            if (!token || !usuarioTexto) continue;
            try {
                const usuario = JSON.parse(usuarioTexto);
                if (usuario?.tipo === 'cliente') return { token, usuario };
            } catch (_) {}
        }
        return null;
    }

    function configurarContratacao(perfil) {
        if (!botaoContratacaoOriginal) return;
        const sessao = obterSessaoCliente();

        if (!sessao) {
            botaoContratacaoOriginal.href = 'login.html';
            botaoContratacaoOriginal.innerHTML = '<i class="fa-regular fa-comments"></i> Entrar para contratar';
            return;
        }

        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = botaoContratacaoOriginal.className;
        botao.innerHTML = '<i class="fa-solid fa-calendar-check"></i> Solicitar contratação';
        botaoContratacaoOriginal.replaceWith(botao);

        const dialog = document.createElement('dialog');
        dialog.className = 'modal-contratacao';
        dialog.innerHTML = `
            <form id="formContratacao" class="form-contratacao">
                <button type="button" class="fechar-contratacao" aria-label="Fechar">&times;</button>
                <h2>Solicitar serviço</h2>
                <p>Preencha os dados para enviar seu pedido ao profissional.</p>
                <label for="contratacaoServico">Serviço</label>
                <select id="contratacaoServico" name="servico_id" required>
                    <option value="">Selecione um serviço</option>
                    ${(perfil.servicos || []).map(item => `<option value="${escapar(item.id)}">${escapar(item.titulo)} — ${item.tipo_preco === 'orcamento' ? 'Sob orçamento' : moeda(item.preco)}</option>`).join('')}
                </select>
                <label for="contratacaoEndereco">Endereço do atendimento</label>
                <select id="contratacaoEndereco" name="endereco_id" required>
                    <option value="">Carregando endereços...</option>
                </select>
                <label for="contratacaoData">Data</label>
                <input id="contratacaoData" name="data" type="date" required>
                <label for="contratacaoHora">Horário</label>
                <input id="contratacaoHora" name="hora" type="time" required value="09:00">
                <label for="contratacaoObs">Observações (opcional)</label>
                <textarea id="contratacaoObs" name="observacoes" maxlength="1000" rows="3" placeholder="Descreva detalhes importantes do serviço"></textarea>
                <p class="mensagem-contratacao" id="mensagemContratacao" role="status"></p>
                <button type="submit" class="btn-enviar-contratacao">Enviar solicitação</button>
            </form>`;
        document.body.appendChild(dialog);

        const dataInput = dialog.querySelector('#contratacaoData');
        const amanha = new Date();
        amanha.setDate(amanha.getDate() + 1);
        const dataMinima = new Date(amanha.getTime() - amanha.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        dataInput.min = dataMinima;
        dataInput.value = dataMinima;

        const fechar = () => dialog.close();
        dialog.querySelector('.fechar-contratacao').addEventListener('click', fechar);
        dialog.addEventListener('click', evento => {
            if (evento.target === dialog) fechar();
        });

        botao.addEventListener('click', async () => {
            dialog.showModal();
            const campoEndereco = dialog.querySelector('#contratacaoEndereco');
            if (campoEndereco.dataset.carregado) return;
            try {
                const resposta = await fetch(`${api}/enderecos`, {
                    headers: { Authorization: `Bearer ${sessao.token}` }
                });
                const dados = await resposta.json();
                if (!resposta.ok) throw new Error(dados.mensagem || 'Não foi possível carregar seus endereços.');
                const enderecos = Array.isArray(dados.enderecos) ? dados.enderecos : [];
                campoEndereco.innerHTML = enderecos.length
                    ? '<option value="">Selecione um endereço</option>' + enderecos.map(endereco => {
                        const descricao = [endereco.rua, endereco.numero, endereco.bairro, endereco.cidade, endereco.uf].filter(Boolean).join(', ');
                        return `<option value="${escapar(endereco.id)}">${escapar(descricao)}</option>`;
                    }).join('')
                    : '<option value="">Nenhum endereço cadastrado</option>';
                campoEndereco.dataset.carregado = '1';
                if (!enderecos.length) dialog.querySelector('#mensagemContratacao').textContent = 'Cadastre um endereço na área do cliente antes de solicitar um serviço.';
            } catch (erro) {
                campoEndereco.innerHTML = '<option value="">Erro ao carregar endereços</option>';
                dialog.querySelector('#mensagemContratacao').textContent = erro.message;
            }
        });

        dialog.querySelector('#formContratacao').addEventListener('submit', async evento => {
            evento.preventDefault();
            const formulario = evento.currentTarget;
            const enviar = formulario.querySelector('[type="submit"]');
            const mensagem = dialog.querySelector('#mensagemContratacao');
            const dados = new FormData(formulario);
            const servicoId = Number(dados.get('servico_id'));
            const enderecoId = Number(dados.get('endereco_id'));
            const data = String(dados.get('data') || '');
            const hora = String(dados.get('hora') || '');
            if (!servicoId || !enderecoId || !data || !hora) {
                mensagem.textContent = 'Preencha o serviço, endereço, data e horário.';
                return;
            }
            enviar.disabled = true;
            enviar.textContent = 'Enviando...';
            mensagem.textContent = '';
            try {
                const resposta = await fetch(`${api}/pedidos`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${sessao.token}`
                    },
                    body: JSON.stringify({
                        servico_id: servicoId,
                        endereco_id: enderecoId,
                        data_agendada: `${data} ${hora}`,
                        observacoes: String(dados.get('observacoes') || '').trim()
                    })
                });
                const resultado = await resposta.json();
                if (!resposta.ok) throw new Error(resultado.mensagem || 'Não foi possível enviar a solicitação.');
                mensagem.textContent = 'Solicitação enviada! Você pode acompanhar o pedido em Meus pedidos.';
                enviar.textContent = 'Solicitação enviada';
                enviar.disabled = true;
                setTimeout(() => {
                    dialog.close();
                    window.location.href = 'pedidos.html';
                }, 1400);
            } catch (erro) {
                mensagem.textContent = erro.message;
                enviar.disabled = false;
                enviar.textContent = 'Enviar solicitação';
            }
        });
    }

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
        configurarContratacao(perfil);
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
