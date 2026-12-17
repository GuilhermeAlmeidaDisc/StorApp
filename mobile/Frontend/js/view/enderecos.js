document.addEventListener('DOMContentLoaded', () => {
    const api = window.enderecosFetch;
    const painelApi = window.painelClienteFetch;
    const lista = document.getElementById('listaEnderecos');
    const form = document.getElementById('formEndereco');
    const cardForm = document.getElementById('cardFormularioEndereco');
    const feedback = document.getElementById('mensagemFeedback');
    const contador = document.getElementById('contadorEnderecos');
    const btnNovo = document.getElementById('btnNovoEndereco');
    const btnFechar = document.getElementById('btnFecharFormulario');
    const btnCancelar = document.getElementById('btnCancelarEndereco');
    const btnSair = document.querySelector('.btn-sair');
    let enderecos = [];
    let editando = null;

    if (!api || !lista || !form) {
        console.error('Não foi possível inicializar a página de endereços.');
        return;
    }

    const campo = id => document.getElementById(id);
    const valor = id => campo(id)?.value.trim() || '';
    const escapar = texto => String(texto ?? '').replace(/[&<>"']/g, c => ({
        '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    })[c]);

    function mensagem(texto, erro = false) {
        feedback.hidden = false;
        feedback.textContent = texto;
        feedback.classList.toggle('erro', erro);
        feedback.classList.toggle('sucesso', !erro);
    }

    function abrirFormulario(endereco = null) {
        editando = endereco?.id ?? null;
        form.reset();
        ['cep','rua','numero','complemento','bairro','cidade','uf','latitude','longitude']
            .forEach(id => { if (endereco && campo(id)) campo(id).value = endereco[id] ?? ''; });
        campo('tituloFormularioEndereco').textContent = endereco ? 'Editar endereço' : 'Adicionar novo endereço';
        campo('btnSalvarEndereco').innerHTML = '<i class="fa-solid fa-check"></i> ' + (endereco ? 'Salvar alterações' : 'Salvar endereço');
        cardForm.hidden = false;
        cardForm.scrollIntoView({behavior:'smooth',block:'start'});
    }

    function fecharFormulario() {
        cardForm.hidden = true;
        editando = null;
        form.reset();
    }

    function renderizar() {
        contador.textContent = enderecos.length + (enderecos.length === 1 ? ' endereço' : ' endereços');
        if (!enderecos.length) {
            lista.innerHTML = '<div class="enderecos-vazio"><i class="fa-solid fa-location-dot"></i><h3>Nenhum endereço cadastrado</h3><p>Adicione um endereço para facilitar suas próximas solicitações.</p></div>';
            return;
        }
        lista.innerHTML = enderecos.map(e => {
            const id = escapar(e.id);
            const rua = [e.rua, e.numero].filter(Boolean).map(escapar).join(', ');
            const complemento = escapar(e.complemento);
            const bairro = escapar(e.bairro);
            const cidade = [e.cidade, e.uf].filter(Boolean).map(escapar).join(' - ');
            const cep = escapar(e.cep);
            return `<article class="endereco-card" data-id="${id}">
                <div class="endereco-card-topo">
                    <div class="endereco-card-identificacao">
                        <div class="endereco-card-icone"><i class="fa-solid fa-house"></i></div>
                        <div><h4>Local de atendimento</h4><span>Endereço cadastrado</span></div>
                    </div>
                    <div class="endereco-card-acoes">
                        <button type="button" class="btn-editar-endereco" data-editar="${id}" aria-label="Editar endereço"><i class="fa-solid fa-pen"></i></button>
                        <button type="button" class="btn-remover-endereco" data-remover="${id}" aria-label="Remover endereço"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
                <div class="endereco-card-corpo">
                    <p class="endereco-linha-principal">${rua || 'Endereço sem identificação'}</p>
                    ${complemento ? `<p><i class="fa-solid fa-building"></i> ${complemento}</p>` : ''}
                    ${bairro ? `<p><i class="fa-solid fa-map"></i> ${bairro}</p>` : ''}
                    ${cidade ? `<p><i class="fa-solid fa-location-dot"></i> ${cidade}</p>` : ''}
                </div>
                <div class="endereco-card-rodape"><i class="fa-solid fa-envelope"></i><span>CEP: ${cep || 'Não informado'}</span></div>
            </article>`;
        }).join('');
    }

    async function carregar() {
        lista.innerHTML = '<div class="enderecos-carregando"><i class="fa-solid fa-spinner fa-spin"></i><p>Carregando seus endereços...</p></div>';
        try {
            const resultado = await api.listarEnderecos();
            enderecos = Array.isArray(resultado) ? resultado : (resultado.enderecos || resultado.dados || []);
            renderizar();
        } catch (erro) {
            lista.innerHTML = '<div class="enderecos-erro"><p>Não foi possível carregar seus endereços.</p></div>';
            mensagem(erro.message || 'Erro ao carregar endereços.', true);
        }
    }

    btnNovo?.addEventListener('click', () => abrirFormulario());
    btnFechar?.addEventListener('click', fecharFormulario);
    btnCancelar?.addEventListener('click', fecharFormulario);

    form.addEventListener('submit', async evento => {
        evento.preventDefault();
        const dados = {
            cep: valor('cep'), rua: valor('rua'), numero: valor('numero'),
            complemento: valor('complemento'), bairro: valor('bairro'),
            cidade: valor('cidade'), uf: valor('uf'),
            latitude: valor('latitude') || null, longitude: valor('longitude') || null
        };
        const botao = campo('btnSalvarEndereco');
        botao.disabled = true;
        try {
            if (editando) await api.atualizarEndereco(editando, dados);
            else await api.cadastrarEndereco(dados);
            mensagem(editando ? 'Endereço atualizado com sucesso.' : 'Endereço cadastrado com sucesso.');
            fecharFormulario();
            await carregar();
        } catch (erro) {
            mensagem(erro.message || 'Não foi possível salvar o endereço.', true);
        } finally {
            botao.disabled = false;
        }
    });

    lista.addEventListener('click', async evento => {
        const editar = evento.target.closest('[data-editar]');
        const remover = evento.target.closest('[data-remover]');
        if (editar) {
            const endereco = enderecos.find(e => String(e.id) === editar.dataset.editar);
            if (endereco) abrirFormulario(endereco);
        }
        if (remover && window.confirm('Deseja realmente remover este endereço?')) {
            remover.disabled = true;
            try {
                await api.desativarEndereco(remover.dataset.remover);
                mensagem('Endereço removido com sucesso.');
                await carregar();
            } catch (erro) {
                mensagem(erro.message || 'Não foi possível remover o endereço.', true);
                remover.disabled = false;
            }
        }
    });

    campo('btnObterLocalizacao')?.addEventListener('click', () => {
        if (!navigator.geolocation) return mensagem('Seu navegador não oferece geolocalização.', true);
        navigator.geolocation.getCurrentPosition(pos => {
            campo('latitude').value = pos.coords.latitude;
            campo('longitude').value = pos.coords.longitude;
            mensagem('Localização obtida com sucesso.');
        }, () => mensagem('Não foi possível obter sua localização.', true));
    });

    let consultaCep = 0;
    let ultimoCepConsultado = '';

    async function buscarCep(cep) {
        const numeroConsulta = ++consultaCep;
        const erroCep = campo('erroCep');
        const mostrarErro = texto => {
            if (erroCep) erroCep.textContent = texto;
        };

        if (!/^\d{8}$/.test(cep) || cep === ultimoCepConsultado) return;
        ultimoCepConsultado = cep;
        mostrarErro('Consultando CEP...');

        try {
            const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            if (!resposta.ok) throw new Error('Falha na consulta do CEP.');

            const endereco = await resposta.json();
            if (numeroConsulta !== consultaCep) return;
            if (endereco.erro) {
                ultimoCepConsultado = '';
                mostrarErro('CEP não encontrado. Verifique os números digitados.');
                return;
            }

            campo('rua').value = endereco.logradouro || '';
            campo('bairro').value = endereco.bairro || '';
            campo('cidade').value = endereco.localidade || '';
            campo('uf').value = endereco.uf || '';
            mostrarErro('');
            mensagem('Endereço preenchido automaticamente pelo CEP.');
        } catch {
            if (numeroConsulta !== consultaCep) return;
            ultimoCepConsultado = '';
            mostrarErro('Não foi possível consultar o CEP. Preencha o endereço manualmente.');
        }
    }

    campo('cep')?.addEventListener('input', evento => {
        const cep = evento.target.value.replace(/\D/g, '').slice(0,8);
        evento.target.value = cep.length > 5 ? cep.slice(0,5) + '-' + cep.slice(5) : cep;
        if (cep.length !== 8) {
            consultaCep++;
            ultimoCepConsultado = '';
            if (campo('erroCep')) campo('erroCep').textContent = '';
        } else {
            buscarCep(cep);
        }
    });

    btnSair?.addEventListener('click', () => {
        painelApi?.encerrarSessao?.();
        window.location.href = 'login.html';
    });

    async function iniciar() {
        try {
            painelApi?.obterSessao?.();
            const perfil = await painelApi?.buscarPerfilCliente?.();
            const usuario = perfil?.usuario || perfil?.dados || perfil;
            const nome = usuario?.nome || 'Cliente';
            if (campo('nomeClienteSidebar')) campo('nomeClienteSidebar').textContent = nome;
            if (campo('nomeClienteHeader')) campo('nomeClienteHeader').textContent = nome.split(/\s+/)[0];
        } catch (erro) {
            window.location.href = 'login.html';
            return;
        }
        await carregar();
    }

    iniciar();
});
