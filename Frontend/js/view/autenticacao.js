
document.addEventListener('DOMContentLoaded', () => {

    // ======================================================
    // ELEMENTOS E FUNÇÕES AUXILIARES
    // ======================================================

    const autenticacao = window.autenticacaoFetch;

    let emailRecuperacao = '';

    function exibirMensagem(elemento, mensagem, tipo = 'erro') {
        if (!elemento) return;

        elemento.textContent = mensagem;
        elemento.classList.remove('erro', 'sucesso');
        elemento.classList.add(tipo);
    }

    function limparMensagem(elemento) {
        if (!elemento) return;

        elemento.textContent = '';
        elemento.classList.remove('erro', 'sucesso');
    }

    function campoPreenchido(campo) {
        return campo &&
            typeof campo.value === 'string' &&
            campo.value.trim() !== '';
    }

    function controlarBotao(botao, carregando, textoOriginal) {
        if (!botao) return;

        botao.disabled = carregando;
        botao.textContent = carregando
            ? 'Aguarde...'
            : textoOriginal;
    }

    // ======================================================
    // ARMAZENAR SESSÃO
    // ======================================================

    function salvarSessao(resultado, manterConectado) {

        // Evitar sessões antigas nos dois armazenamentos.
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        sessionStorage.removeItem('token');
        sessionStorage.removeItem('usuario');

        const armazenamento = manterConectado
            ? localStorage
            : sessionStorage;

        armazenamento.setItem('token', resultado.token);

        armazenamento.setItem(
            'usuario',
            JSON.stringify(resultado.usuario)
        );
    }

    // ======================================================
    // MOSTRAR E OCULTAR SENHA
    // ======================================================

    const botoesSenha = document.querySelectorAll(
        '[data-toggle-password]'
    );

    botoesSenha.forEach(botao => {

        botao.addEventListener('click', () => {

            const campo = botao.parentElement.querySelector(
                '[data-password]'
            );

            if (!campo) return;

            const mostrarSenha = campo.type === 'password';

            campo.type = mostrarSenha ? 'text' : 'password';

            botao.innerHTML = mostrarSenha
                ? '<i class="fa-regular fa-eye-slash"></i>'
                : '<i class="fa-regular fa-eye"></i>';

            botao.setAttribute(
                'aria-label',
                mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'
            );

            botao.setAttribute(
                'aria-pressed',
                String(mostrarSenha)
            );

        });

    });

    // ======================================================
    // LOGIN
    // ======================================================

    const formLogin = document.getElementById('formLogin');

    if (formLogin) {

        const email = document.getElementById('EmailLogin');
        const senha = document.getElementById('SenhaLogin');

        const mensagem = document.getElementById('mensagemLogin');

        const botao = document.getElementById('btnSubmitLogin');

        const manterConectado = document.getElementById(
            'manterConectado'
        );

        const textoOriginal = botao
            ? botao.textContent
            : 'Entrar';

        formLogin.addEventListener('submit', async evento => {

            evento.preventDefault();

            limparMensagem(mensagem);

            if (!campoPreenchido(email)) {
                exibirMensagem(mensagem, 'Informe seu e-mail.');
                email.focus();
                return;
            }

            if (!email.checkValidity()) {
                exibirMensagem(
                    mensagem,
                    'Informe um endereço de e-mail válido.'
                );
                email.focus();
                return;
            }

            if (!campoPreenchido(senha)) {
                exibirMensagem(mensagem, 'Informe sua senha.');
                senha.focus();
                return;
            }

            if (!autenticacao ||
                typeof autenticacao.loginUsuario !== 'function') {

                exibirMensagem(
                    mensagem,
                    'Não foi possível carregar o serviço de autenticação.'
                );
                return;
            }

            controlarBotao(botao, true, textoOriginal);

            try {

                const resultado = await autenticacao.loginUsuario({
                    email: email.value.trim(),
                    senha: senha.value
                });

                if (!resultado || !resultado.token) {
                    throw new Error(
                        'O servidor não retornou o token de autenticação.'
                    );
                }

                salvarSessao(
                    resultado,
                    Boolean(manterConectado?.checked)
                );

                exibirMensagem(
                    mensagem,
                    resultado.mensagem || 'Login realizado com sucesso.',
                    'sucesso'
                );

                const tipoUsuario = resultado.usuario?.tipo;

                const destinos = {
                    cliente: 'painel-cliente.html',
                    colaborador: 'painel-colaborador.html',
                    admin: 'painel-administrativo.html'
                };

                const destino = destinos[tipoUsuario];

                if (!destino) {
                    throw new Error('Tipo de usuário não reconhecido.');
                }

                window.location.href = destino;

            } catch (erro) {

                exibirMensagem(
                    mensagem,
                    erro.message || 'Erro ao realizar login.'
                );

            } finally {

                controlarBotao(botao, false, textoOriginal);

            }

        });

    }

    // ======================================================
    // CADASTRO
    // ======================================================

    const formCadastro = document.getElementById('formCadastro');

    if (formCadastro) {

        const nome = document.getElementById('NomeCadastro');
        const email = document.getElementById('EmailCadastro');
        const telefone = document.getElementById('TelefoneCadastro');

        const senha = document.getElementById('SenhaCadastro');

        const confirmarSenha = document.getElementById(
            'ConfirmarSenhaCadastro'
        );

        const mensagem = document.getElementById('mensagemCadastro');

        const botao = document.getElementById('btnSubmitCadastro');

        const textoOriginal = botao
            ? botao.textContent
            : 'Criar conta';

        formCadastro.addEventListener('submit', async evento => {

            evento.preventDefault();

            limparMensagem(mensagem);

            if (!campoPreenchido(nome)) {
                exibirMensagem(mensagem, 'Informe seu nome completo.');
                nome.focus();
                return;
            }

            if (nome.value.trim().length > 120) {
                exibirMensagem(
                    mensagem,
                    'O nome deve ter no máximo 120 caracteres.'
                );
                nome.focus();
                return;
            }

            if (!campoPreenchido(email)) {
                exibirMensagem(mensagem, 'Informe seu e-mail.');
                email.focus();
                return;
            }

            if (!email.checkValidity()) {
                exibirMensagem(
                    mensagem,
                    'Informe um endereço de e-mail válido.'
                );
                email.focus();
                return;
            }

            if (email.value.trim().length > 150) {
                exibirMensagem(
                    mensagem,
                    'O e-mail deve ter no máximo 150 caracteres.'
                );
                email.focus();
                return;
            }

            if (!campoPreenchido(telefone)) {
                exibirMensagem(mensagem, 'Informe seu telefone.');
                telefone.focus();
                return;
            }

            const tipoSelecionado = formCadastro.querySelector(
                'input[name="tipo"]:checked'
            );

            if (!tipoSelecionado) {
                exibirMensagem(
                    mensagem,
                    'Selecione como deseja utilizar o StorAPP.'
                );
                return;
            }

            if (!campoPreenchido(senha)) {
                exibirMensagem(mensagem, 'Informe uma senha.');
                senha.focus();
                return;
            }

            if (senha.value.length < 8) {
                exibirMensagem(
                    mensagem,
                    'A senha deve possuir pelo menos 8 caracteres.'
                );
                senha.focus();
                return;
            }

            if (!campoPreenchido(confirmarSenha)) {
                exibirMensagem(mensagem, 'Confirme sua senha.');
                confirmarSenha.focus();
                return;
            }

            if (senha.value !== confirmarSenha.value) {
                exibirMensagem(
                    mensagem,
                    'As senhas informadas não coincidem.'
                );
                confirmarSenha.focus();
                return;
            }

            if (!autenticacao ||
                typeof autenticacao.cadastrarUsuario !== 'function') {

                exibirMensagem(
                    mensagem,
                    'Não foi possível carregar o serviço de autenticação.'
                );
                return;
            }

            controlarBotao(botao, true, textoOriginal);

            try {

                const dadosCadastro = {
                    nome: nome.value.trim(),
                    email: email.value.trim(),
                    telefone: telefone.value.trim(),
                    senha: senha.value,
                    tipo: tipoSelecionado.value
                };

                const resultado = await autenticacao.cadastrarUsuario(
                    dadosCadastro
                );

                exibirMensagem(
                    mensagem,
                    resultado.mensagem || 'Cadastro realizado com sucesso.',
                    'sucesso'
                );

                formCadastro.reset();

                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);

            } catch (erro) {

                exibirMensagem(
                    mensagem,
                    erro.message || 'Erro ao realizar cadastro.'
                );

            } finally {

                controlarBotao(botao, false, textoOriginal);

            }

        });

    }

    // ======================================================
    // RECUPERAÇÃO DE SENHA - SOLICITAR CÓDIGO
    // ======================================================

    const formSolicitar = document.getElementById(
        'formSolicitarRecuperacao'
    );

    if (formSolicitar) {

        const email = document.getElementById('EmailRecuperacao');

        const mensagem = document.getElementById(
            'mensagemSolicitar'
        );

        const etapaSolicitar = document.getElementById(
            'etapaSolicitar'
        );

        const etapaRedefinir = document.getElementById(
            'etapaRedefinir'
        );

        const botao = document.getElementById(
            'btnSolicitarRecuperacao'
        );

        const textoOriginal = botao
            ? botao.textContent
            : 'Enviar código';

        formSolicitar.addEventListener('submit', async evento => {

            evento.preventDefault();

            limparMensagem(mensagem);

            if (!campoPreenchido(email)) {
                exibirMensagem(mensagem, 'Informe seu e-mail.');
                email.focus();
                return;
            }

            if (!email.checkValidity()) {
                exibirMensagem(
                    mensagem,
                    'Informe um endereço de e-mail válido.'
                );
                email.focus();
                return;
            }

            if (email.value.trim().length > 150) {
                exibirMensagem(
                    mensagem,
                    'O e-mail deve ter no máximo 150 caracteres.'
                );
                email.focus();
                return;
            }

            if (!autenticacao ||
                typeof autenticacao.solicitarRecuperacaoSenha !== 'function') {

                exibirMensagem(
                    mensagem,
                    'Serviço de recuperação indisponível.'
                );
                return;
            }

            controlarBotao(botao, true, textoOriginal);

            try {

                const resultado =
                    await autenticacao.solicitarRecuperacaoSenha(
                        email.value.trim()
                    );

                emailRecuperacao = email.value.trim();

                exibirMensagem(
                    mensagem,
                    resultado.mensagem ||
                    'Se o e-mail estiver cadastrado, você receberá um código de recuperação.',
                    'sucesso'
                );

                setTimeout(() => {

                    if (etapaSolicitar && etapaRedefinir) {

                        etapaSolicitar.hidden = true;
                        etapaRedefinir.hidden = false;

                    }

                    const campoCodigo = document.getElementById(
                        'CodigoRecuperacao'
                    );

                    campoCodigo?.focus();

                }, 1200);

            } catch (erro) {

                exibirMensagem(
                    mensagem,
                    erro.message || 'Erro ao solicitar recuperação.'
                );

            } finally {

                controlarBotao(botao, false, textoOriginal);

            }

        });

    }

    // ======================================================
    // RECUPERAÇÃO DE SENHA - REDEFINIR SENHA
    // ======================================================

    const formRedefinir = document.getElementById(
        'formRedefinirSenha'
    );

    if (formRedefinir) {

        const codigo = document.getElementById('CodigoRecuperacao');

        const novaSenha = document.getElementById('NovaSenha');

        const confirmarSenha = document.getElementById(
            'ConfirmarNovaSenha'
        );

        const mensagem = document.getElementById(
            'mensagemRedefinir'
        );

        const botao = document.getElementById('btnRedefinirSenha');

        const textoOriginal = botao
            ? botao.textContent
            : 'Redefinir senha';

        formRedefinir.addEventListener('submit', async evento => {

            evento.preventDefault();

            limparMensagem(mensagem);

            if (!emailRecuperacao) {
                exibirMensagem(
                    mensagem,
                    'Solicite primeiro um código de recuperação.'
                );
                return;
            }

            if (!campoPreenchido(codigo)) {
                exibirMensagem(
                    mensagem,
                    'Informe o código recebido por e-mail.'
                );
                codigo.focus();
                return;
            }

            if (!/^\d{6}$/.test(codigo.value.trim())) {
                exibirMensagem(
                    mensagem,
                    'O código deve possuir exatamente 6 números.'
                );
                codigo.focus();
                return;
            }

            if (!campoPreenchido(novaSenha)) {
                exibirMensagem(
                    mensagem,
                    'Informe sua nova senha.'
                );
                novaSenha.focus();
                return;
            }

            if (novaSenha.value.length < 8) {
                exibirMensagem(
                    mensagem,
                    'A senha deve possuir pelo menos 8 caracteres.'
                );
                novaSenha.focus();
                return;
            }

            if (!campoPreenchido(confirmarSenha)) {
                exibirMensagem(
                    mensagem,
                    'Confirme sua nova senha.'
                );
                confirmarSenha.focus();
                return;
            }

            if (novaSenha.value !== confirmarSenha.value) {
                exibirMensagem(
                    mensagem,
                    'As senhas informadas não coincidem.'
                );
                confirmarSenha.focus();
                return;
            }

            if (!autenticacao ||
                typeof autenticacao.redefinirSenha !== 'function') {

                exibirMensagem(
                    mensagem,
                    'Serviço de redefinição indisponível.'
                );
                return;
            }

            controlarBotao(botao, true, textoOriginal);

            try {

                const resultado = await autenticacao.redefinirSenha({

                    email: emailRecuperacao,
                    codigo: codigo.value.trim(),
                    novaSenha: novaSenha.value,
                    confirmarSenha: confirmarSenha.value

                });

                exibirMensagem(
                    mensagem,
                    resultado.mensagem || 'Senha redefinida com sucesso.',
                    'sucesso'
                );

                formRedefinir.reset();

                emailRecuperacao = '';

                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1800);

            } catch (erro) {

                exibirMensagem(
                    mensagem,
                    erro.message || 'Erro ao redefinir senha.'
                );

            } finally {

                controlarBotao(botao, false, textoOriginal);

            }

        });

        // Aceitar somente números no código.

        if (codigo) {

            codigo.addEventListener('input', () => {

                codigo.value = codigo.value
                    .replace(/\D/g, '')
                    .slice(0, 6);

            });

        }

    }

    // ======================================================
    // VOLTAR PARA SOLICITAÇÃO DE RECUPERAÇÃO
    // ======================================================

    const btnVoltarSolicitacao = document.getElementById(
        'btnVoltarSolicitacao'
    );

    if (btnVoltarSolicitacao) {

        btnVoltarSolicitacao.addEventListener('click', () => {

            const etapaSolicitar = document.getElementById(
                'etapaSolicitar'
            );

            const etapaRedefinir = document.getElementById(
                'etapaRedefinir'
            );

            const mensagemSolicitar = document.getElementById(
                'mensagemSolicitar'
            );

            const mensagemRedefinir = document.getElementById(
                'mensagemRedefinir'
            );

            const email = document.getElementById('EmailRecuperacao');

            const formRedefinir = document.getElementById(
                'formRedefinirSenha'
            );

            if (formRedefinir) {
                formRedefinir.reset();
            }

            limparMensagem(mensagemSolicitar);
            limparMensagem(mensagemRedefinir);

            emailRecuperacao = '';

            if (etapaRedefinir && etapaSolicitar) {

                etapaRedefinir.hidden = true;
                etapaSolicitar.hidden = false;

            }

            email?.focus();

        });

    }

});
