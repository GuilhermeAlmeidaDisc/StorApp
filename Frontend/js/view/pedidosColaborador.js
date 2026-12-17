
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const api = window.pedidosColaboradorFetch;
  const painelApi = window.painelColaboradorFetch;
  const modoVisualizacao = new URLSearchParams(window.location.search).get("visualizar") === "1";

  if (!api || !painelApi) {
    console.error("As APIs do painel do colaborador não foram carregadas.");
    return;
  }

  const elementos = {
    nomeSidebar: document.getElementById("nomeColaboradorSidebar"),
    nomeHeader: document.getElementById("nomeColaboradorHeader"),
    btnSair: document.getElementById("btnSair"),
    btnMenuMobile: document.getElementById("btnMenuMobile"),
    sidebar: document.getElementById("sidebar"),
    btnFecharSidebar: document.getElementById("btnFecharSidebar"),
    sidebarOverlay: document.getElementById("sidebarOverlay"),
    btnAtualizar: document.getElementById("btnAtualizarPedidos"),
    filtroStatus: document.getElementById("filtroStatus"),
    filtroBusca: document.getElementById("filtroBusca"),
    mensagemFeedback: document.getElementById("mensagemFeedback"),
    totalPendentes: document.getElementById("totalPendentes"),
    totalAceitos: document.getElementById("totalAceitos"),
    totalEmAndamento: document.getElementById("totalEmAndamento"),
    totalConcluidos: document.getElementById("totalConcluidos"),
    quantidadePedidos: document.getElementById("quantidadePedidos"),
    listaPedidos: document.getElementById("listaPedidos"),
    modal: document.getElementById("modalDetalhesPedido"),
    tituloModal: document.getElementById("tituloModalPedido"),
    conteudoModal: document.getElementById("conteudoDetalhesPedido"),
    acoesModal: document.getElementById("acoesModalPedido"),
    btnNotificacoes: document.getElementById("btnNotificacoes"),
    painelNotificacoes: document.getElementById("painelNotificacoes"),
    indicadorNotificacoes: document.getElementById("indicadorNotificacoes"),
    totalNotificacoes: document.getElementById("totalNotificacoes"),
    listaNotificacoes: document.getElementById("listaNotificacoes"),
    btnMarcarTodasLidas: document.getElementById("btnMarcarTodasLidas"),
    historicoPedido: document.getElementById("historicoPedido"),
    listaHistoricoPedido: document.getElementById("listaHistoricoPedido"),
  };

  let pedidos = [];
  let pedidoSelecionado = null;
  let notificacoes = [];
  let modalDetalhes = null;
  let carregando = false;

  const dadosDemonstracao = {
    perfil: {
      nome: "Carlos Oliveira",
      tipo: "colaborador",
    },
    pedidos: [
      {
        id: 101,
        cliente_nome: "Mariana Costa",
        servico_titulo: "Instalação de ventilador",
        tipo_preco: "fixo",
        descricao: "Instalação de ventilador de teto na sala.",
        data_agendada: "2026-12-16 14:00:00",
        valor_total: 180,
        status: "pendente",
        endereco: {
          rua: "Rua das Flores",
          numero: "120",
          bairro: "Centro",
          cidade: "Embu-Guaçu",
          uf: "SP",
        },
      },
      {
        id: 102,
        cliente_nome: "Roberto Almeida",
        servico_titulo: "Manutenção elétrica",
        tipo_preco: "hora",
        descricao: "Verificação de tomadas e interruptores.",
        data_agendada: "2026-12-17 09:00:00",
        valor_total: 0,
        status: "aceito",
      },
      {
        id: 103,
        cliente_nome: "Fernanda Souza",
        servico_titulo: "Reparo hidráulico",
        tipo_preco: "orcamento",
        descricao: "Reparo de vazamento na pia da cozinha.",
        data_agendada: "2026-12-13 11:00:00",
        valor_total: 150,
        status: "em_andamento",
      },
      {
        id: 104,
        cliente_nome: "Paulo Mendes",
        servico_titulo: "Montagem de móveis",
        tipo_preco: "fixo",
        descricao: "Montagem de guarda-roupa de duas portas.",
        data_agendada: "2026-12-09 13:00:00",
        valor_total: 320,
        status: "concluido",
      },
      {
        id: 105,
        cliente_nome: "Juliana Martins",
        servico_titulo: "Pintura residencial",
        tipo_preco: "orcamento",
        descricao: "Pintura de um quarto.",
        data_agendada: "2026-12-10 08:00:00",
        valor_total: 450,
        status: "cancelado",
      },
    ],
    notificacoes: [],
  };

  function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, (caractere) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    })[caractere]);
  }

  function obterObjeto(dados, chaves = []) {
    let resultado = dados;

    for (const chave of chaves) {
      if (!resultado || typeof resultado !== "object") return {};
      resultado = resultado[chave];
    }

    return resultado && typeof resultado === "object" ? resultado : {};
  }

  function obterLista(resposta, chaves = []) {
    if (Array.isArray(resposta)) return resposta;

    for (const chave of chaves) {
      if (Array.isArray(resposta?.[chave])) return resposta[chave];
    }

    return [];
  }

  function obterValor(objeto, chaves, padrao = "") {
    for (const chave of chaves) {
      const valor = objeto?.[chave];
      if (valor !== undefined && valor !== null && valor !== "") return valor;
    }

    return padrao;
  }

  function converterData(valor) {
    if (!valor) return null;

    if (valor instanceof Date) {
      return Number.isNaN(valor.getTime()) ? null : valor;
    }

    const texto = String(valor).trim();
    const correspondencia = texto.match(
      /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/
    );

    if (correspondencia) {
      const [, ano, mes, dia, hora, minuto, segundo] = correspondencia;

      return new Date(
        Number(ano),
        Number(mes) - 1,
        Number(dia),
        Number(hora),
        Number(minuto),
        Number(segundo || 0)
      );
    }

    const data = new Date(texto);
    return Number.isNaN(data.getTime()) ? null : data;
  }

  function formatarData(valor) {
    const data = converterData(valor);
    return data ? data.toLocaleDateString("pt-BR") : "Data não informada";
  }

  function formatarHorario(valor) {
    const data = converterData(valor);

    return data
      ? data.toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Horário não informado";
  }

  function formatarMoeda(valor) {
    const numero = Number(valor);

    if (!Number.isFinite(numero)) return "Valor não informado";

    return numero.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function obterStatus(status) {
    return ({
      pendente: "Pendente",
      aceito: "Aceito",
      em_andamento: "Em andamento",
      concluido: "Concluído",
      cancelado: "Cancelado",
      recusado: "Recusado",
    })[status] || "Indefinido";
  }

  function mostrarFeedback(mensagem, tipo = "sucesso") {
    if (!elementos.mensagemFeedback) return;

    elementos.mensagemFeedback.textContent = mensagem;
    elementos.mensagemFeedback.className = `pedidos-colab-feedback ${tipo}`;
    elementos.mensagemFeedback.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function ocultarFeedback() {
    if (!elementos.mensagemFeedback) return;

    elementos.mensagemFeedback.hidden = true;
    elementos.mensagemFeedback.textContent = "";
  }

  function obterId(pedido) {
    return Number(obterValor(pedido, ["id", "pedido_id"], 0));
  }

  function obterStatusPedido(pedido) {
    return String(obterValor(pedido, ["status"], ""));
  }

  function obterNomeCliente(pedido) {
    return obterValor(pedido, ["cliente_nome", "nome_cliente", "nome"], "Cliente");
  }

  function obterNomeServico(pedido) {
    return obterValor(
      pedido,
      ["servico_titulo", "titulo_servico", "servico_nome"],
      "Serviço não informado"
    );
  }

  function obterDataPedido(pedido) {
    return obterValor(pedido, ["data_agendada", "data_agendamento"], null);
  }

  function atualizarNomePerfil(perfil) {
    const usuario = perfil.usuario || perfil;
    const nome = obterValor(usuario, ["nome"], "Colaborador");

    if (elementos.nomeSidebar) elementos.nomeSidebar.textContent = nome;
    if (elementos.nomeHeader) elementos.nomeHeader.textContent = nome;
  }

  function atualizarIndicadores() {
    const contadores = {
      pendente: 0,
      aceito: 0,
      em_andamento: 0,
      concluido: 0,
    };

    pedidos.forEach((pedido) => {
      const status = obterStatusPedido(pedido);
      if (Object.hasOwn(contadores, status)) contadores[status]++;
    });

    if (elementos.totalPendentes) {
      elementos.totalPendentes.textContent = contadores.pendente;
    }

    if (elementos.totalAceitos) {
      elementos.totalAceitos.textContent = contadores.aceito;
    }

    if (elementos.totalEmAndamento) {
      elementos.totalEmAndamento.textContent = contadores.em_andamento;
    }

    if (elementos.totalConcluidos) {
      elementos.totalConcluidos.textContent = contadores.concluido;
    }
  }

  function criarBotoesAcao(pedido) {
    const id = obterId(pedido);
    const status = obterStatusPedido(pedido);

    let botoes = `
      <button type="button" class="btn-pedido-acao btn-pedido-detalhes"
        data-acao="detalhes" data-id="${id}">
        <i class="fa-solid fa-eye"></i> Detalhes
      </button>
    `;

    if (status === "pendente") {
      botoes += `
        <button type="button" class="btn-pedido-acao btn-pedido-aceitar"
          data-acao="aceitar" data-id="${id}">
          <i class="fa-solid fa-check"></i> Aceitar
        </button>
        <button type="button" class="btn-pedido-acao btn-pedido-recusar"
          data-acao="recusar" data-id="${id}">
          <i class="fa-solid fa-xmark"></i> Recusar
        </button>
      `;
    }

    if (status === "aceito") {
      botoes += `
        <button type="button" class="btn-pedido-acao btn-pedido-iniciar"
          data-acao="iniciar" data-id="${id}">
          <i class="fa-solid fa-play"></i> Iniciar
        </button>
      `;
    }

    if (status === "em_andamento") {
      botoes += `
        <button type="button" class="btn-pedido-acao btn-pedido-concluir"
          data-acao="concluir" data-id="${id}">
          <i class="fa-solid fa-check-double"></i> Concluir
        </button>
      `;
    }

    return botoes;
  }

  function criarItemPedido(pedido) {
    const id = obterId(pedido);
    const nomeCliente = escaparHTML(obterNomeCliente(pedido));
    const nomeServico = escaparHTML(obterNomeServico(pedido));
    const data = obterDataPedido(pedido);
    const status = obterStatusPedido(pedido);

    return `
      <article class="pedido-colab-item">
        <div class="pedido-colab-informacoes">
          <div class="pedido-colab-avatar">
            <i class="fa-solid fa-user"></i>
          </div>
          <div class="pedido-colab-dados">
            <h4>${nomeServico}</h4>
            <p>Cliente: ${nomeCliente}</p>
            <div class="pedido-colab-metadados">
              <span>
                <i class="fa-regular fa-calendar"></i>
                ${formatarData(data)}
              </span>
              <span>
                <i class="fa-regular fa-clock"></i>
                ${formatarHorario(data)}
              </span>
              <span>
                <i class="fa-solid fa-hashtag"></i>
                Pedido ${id}
              </span>
            </div>
          </div>
        </div>
        <div class="pedido-colab-acoes">
          <span class="pedido-colab-status ${escaparHTML(status)}">
            ${obterStatus(status)}
          </span>
          ${criarBotoesAcao(pedido)}
        </div>
      </article>
    `;
  }

  function renderizarPedidos() {
    if (!elementos.listaPedidos) return;

    const statusFiltro = elementos.filtroStatus?.value || "todos";
    const busca = (elementos.filtroBusca?.value || "")
      .trim()
      .toLocaleLowerCase("pt-BR");

    const filtrados = pedidos.filter((pedido) => {
      const status = obterStatusPedido(pedido);
      const correspondeStatus = statusFiltro === "todos" || status === statusFiltro;

      const textoBusca = [
        obterNomeCliente(pedido),
        obterNomeServico(pedido),
        obterId(pedido),
      ].join(" ").toLocaleLowerCase("pt-BR");

      return correspondeStatus && (!busca || textoBusca.includes(busca));
    });

    if (elementos.quantidadePedidos) {
      elementos.quantidadePedidos.textContent =
        `${filtrados.length} solicitação(ões) encontrada(s)`;
    }

    if (!filtrados.length) {
      elementos.listaPedidos.innerHTML = `
        <div class="pedidos-colab-vazio">
          <i class="fa-regular fa-folder-open"></i>
          <strong>Nenhuma solicitação encontrada</strong>
          <p>Não encontramos pedidos com os filtros selecionados. Tente alterar sua busca.</p>
        </div>
      `;
      return;
    }

    elementos.listaPedidos.innerHTML = filtrados.map(criarItemPedido).join("");
  }

  function obterEndereco(pedido) {
    const endereco = pedido.endereco || pedido;
    const rua = obterValor(endereco, ["rua", "logradouro"], "");
    const numero = obterValor(endereco, ["numero"], "");
    const complemento = obterValor(endereco, ["complemento"], "");
    const bairro = obterValor(endereco, ["bairro"], "");
    const cidade = obterValor(endereco, ["cidade"], "");
    const uf = obterValor(endereco, ["uf"], "");
    const cep = obterValor(endereco, ["cep"], "");

    const partes = [
      rua && `${rua}${numero ? `, ${numero}` : ""}`,
      complemento,
      bairro,
      cidade && `${cidade}${uf ? ` - ${uf}` : ""}`,
      cep && `CEP: ${cep}`
    ].filter(Boolean);

    return partes.length ? partes.join(" • ") : "Endereço não informado";
  }

  function renderizarDetalhes(pedido) {
    const id = obterId(pedido);
    const nomeCliente = escaparHTML(obterNomeCliente(pedido));
    const nomeServico = escaparHTML(obterNomeServico(pedido));
    const descricao = escaparHTML(
      obterValor(
        pedido,
        ["descricao", "servico_descricao", "observacoes"],
        "Nenhuma descrição informada."
      )
    );

    const data = obterDataPedido(pedido);
    const status = obterStatusPedido(pedido);
    const valor = obterValor(pedido, ["valor_total"], null);
    const endereco = escaparHTML(obterEndereco(pedido));

    if (elementos.tituloModal) {
      elementos.tituloModal.textContent = `Solicitação #${id}`;
    }

    if (elementos.conteudoModal) {
      elementos.conteudoModal.innerHTML = `
        <div class="detalhes-pedido-conteudo">
          <div class="detalhes-pedido-bloco">
            <span>Serviço solicitado</span>
            <strong>${nomeServico}</strong>
          </div>
          <div class="detalhes-pedido-bloco">
            <span>Cliente</span>
            <strong>${nomeCliente}</strong>
          </div>
          <div class="detalhes-pedido-bloco">
            <span>Descrição / observações</span>
            <strong>${descricao}</strong>
          </div>
          <div class="detalhes-pedido-bloco">
            <span>Data agendada</span>
            <strong>${formatarData(data)} às ${formatarHorario(data)}</strong>
          </div>
          <div class="detalhes-pedido-bloco">
            <span>Endereço</span>
            <strong>${endereco}</strong>
          </div>
          <div class="detalhes-pedido-bloco">
            <span>Valor total</span>
            <strong>${formatarMoeda(valor)}</strong>
          </div>
          <div class="detalhes-pedido-bloco">
            <span>Tipo de preço</span>
            <strong>${escaparHTML(pedido.tipo_preco || "Não informado")}</strong>
          </div>
          <div class="detalhes-pedido-bloco">
            <span>Status atual</span>
            <strong>${obterStatus(status)}</strong>
          </div>
        </div>
      `;
    }

    if (elementos.acoesModal) {
      elementos.acoesModal.innerHTML = `
        <button type="button" class="btn-modal-fechar" data-bs-dismiss="modal">
          Fechar
        </button>
      `;
    }

    modalDetalhes?.show();
  }

  async function abrirDetalhes(id) {
    try {
      if (modoVisualizacao) {
        const pedido = pedidos.find((item) => obterId(item) === Number(id));
        if (!pedido) return;

        pedidoSelecionado = pedido;
        renderizarDetalhes(pedido);
        await carregarHistorico(id);
        return;
      }

      const resposta = await api.buscarPedido(id);
      const pedido = obterObjeto(resposta, ["pedido"]);

      pedidoSelecionado = Object.keys(pedido).length ? pedido : resposta;
      renderizarDetalhes(pedidoSelecionado);
      await carregarHistorico(id);
    } catch (erro) {
      mostrarFeedback(erro.message, "erro");
    }
  }

  function obterValorInformado(pedido) {
    const tipoPreco = pedido.tipo_preco;

    if (tipoPreco === "fixo") return {};

    if (!["hora", "orcamento"].includes(tipoPreco)) {
      throw new Error(
        "Não foi possível identificar o tipo de preço deste serviço. Atualize a página."
      );
    }

    const pergunta = tipoPreco === "hora"
      ? "Informe o valor total combinado para este serviço por hora:"
      : "Informe o valor total combinado para este serviço por orçamento:";

    const texto = window.prompt(pergunta);

    if (texto === null) return null;

    const valorTexto = texto.trim().replace(",", ".");

    if (!/^\d+(\.\d{1,2})?$/.test(valorTexto)) {
      throw new Error("Informe um valor válido com até duas casas decimais.");
    }

    const valor = Number(valorTexto);

    if (!Number.isFinite(valor) || valor <= 0 || valor > 99999999.99) {
      throw new Error(
        "O valor deve ser maior que zero e respeitar o limite permitido."
      );
    }

    return { valor_total: Number(valor.toFixed(2)) };
  }

  async function executarAcao(id, acao) {
    const pedido = pedidos.find((item) => obterId(item) === Number(id));

    if (!pedido) {
      mostrarFeedback("Pedido não encontrado.", "erro");
      return;
    }

    const mensagens = {
      aceitar: {
        pergunta: "Deseja aceitar esta solicitação?",
        sucesso: "Solicitação aceita com sucesso!",
      },
      recusar: {
        pergunta: "Deseja realmente recusar esta solicitação?",
        sucesso: "Solicitação recusada.",
      },
      iniciar: {
        pergunta: "Deseja iniciar este atendimento?",
        sucesso: "Atendimento iniciado com sucesso!",
      },
      concluir: {
        pergunta: "Deseja concluir este atendimento?",
        sucesso: "Atendimento concluído com sucesso!",
      },
    };

    const configuracao = mensagens[acao];

    if (!configuracao || !window.confirm(configuracao.pergunta)) return;

    let dados = {};

    if (acao === "aceitar") {
      try {
        dados = obterValorInformado(pedido);
      } catch (erro) {
        mostrarFeedback(erro.message, "erro");
        return;
      }

      if (dados === null) return;
    }

    ocultarFeedback();

    try {
      if (modoVisualizacao) {
        const transicoes = {
          aceitar: "aceito",
          recusar: "recusado",
          iniciar: "em_andamento",
          concluir: "concluido",
        };

        pedido.status = transicoes[acao];

        if (dados.valor_total !== undefined) {
          pedido.valor_total = dados.valor_total;
        }
      } else if (acao === "aceitar") {
        await api.aceitarPedido(id, dados);
      } else {
        const funcoes = {
          recusar: api.recusarPedido,
          iniciar: api.iniciarPedido,
          concluir: api.concluirPedido,
        };

        await funcoes[acao](id);
      }

      if (modoVisualizacao) {
        atualizarIndicadores();
        renderizarPedidos();
      } else {
        await carregarPedidos(false);
      }

      mostrarFeedback(configuracao.sucesso, "sucesso");
    } catch (erro) {
      mostrarFeedback(erro.message, "erro");
    }
  }

  elementos.listaPedidos?.addEventListener("click", async (evento) => {
    const botao = evento.target.closest("[data-acao][data-id]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const acao = botao.dataset.acao;

    if (acao === "detalhes") {
      await abrirDetalhes(id);
      return;
    }

    botao.disabled = true;

    try {
      await executarAcao(id, acao);
    } finally {
      botao.disabled = false;
    }
  });

  elementos.filtroStatus?.addEventListener("change", renderizarPedidos);
  elementos.filtroBusca?.addEventListener("input", renderizarPedidos);

  elementos.btnAtualizar?.addEventListener("click", () => {
    carregarPedidos(true);
  });

  async function carregarPedidos(exibirFeedback = false) {
    if (carregando) return;

    carregando = true;

    if (elementos.btnAtualizar) {
      elementos.btnAtualizar.disabled = true;
    }

    if (elementos.listaPedidos) {
      elementos.listaPedidos.innerHTML = `
        <div class="pedidos-colab-carregando">
          <i class="fa-solid fa-spinner fa-spin"></i>
          <span>Atualizando solicitações...</span>
        </div>
      `;
    }

    try {
      if (modoVisualizacao) {
        pedidos = dadosDemonstracao.pedidos.map((pedido) => ({ ...pedido }));
      } else {
        const resposta = await api.buscarPedidos();
        pedidos = obterLista(resposta, ["pedidos", "resultados", "dados"]);
      }

      atualizarIndicadores();
      renderizarPedidos();

      if (exibirFeedback) {
        mostrarFeedback("Solicitações atualizadas.", "sucesso");
      }
    } catch (erro) {
      if (elementos.listaPedidos) {
        elementos.listaPedidos.innerHTML = `
          <div class="pedidos-colab-erro">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <strong>Não foi possível carregar as solicitações</strong>
            <p>${escaparHTML(erro.message)}</p>
          </div>
        `;
      }

      if (elementos.quantidadePedidos) {
        elementos.quantidadePedidos.textContent = "Falha ao carregar solicitações";
      }

      if (exibirFeedback) mostrarFeedback(erro.message, "erro");
    } finally {
      carregando = false;

      if (elementos.btnAtualizar) {
        elementos.btnAtualizar.disabled = false;
      }
    }
  }

  async function carregarHistorico(id) {
    const lista = elementos.listaHistoricoPedido;
    if (!lista) return;

    lista.innerHTML = `
      <p><i class="fa-solid fa-spinner fa-spin"></i> Carregando histórico...</p>
    `;

    try {
      const resposta = modoVisualizacao
        ? dadosDemonstracao.historico || []
        : await api.buscarHistorico(id);

      const historico = obterLista(resposta, ["historico", "dados"]);

      if (!historico.length) {
        lista.innerHTML = "<p>Nenhuma alteração registrada.</p>";
        return;
      }

      const nomesStatus = {
        pendente: "Pendente",
        aceito: "Aceito",
        recusado: "Recusado",
        em_andamento: "Em andamento",
        concluido: "Concluído",
        cancelado: "Cancelado",
      };

      lista.innerHTML = historico.map((item) => `
        <article class="historico-pedido-item">
          <div class="historico-pedido-marcador"></div>
          <div class="historico-pedido-conteudo">
            <strong>
              ${escaparHTML(nomesStatus[item.status_novo] || item.status_novo)}
            </strong>
            <span>Por ${escaparHTML(item.nome_usuario || "Usuário")}</span>
            <p>${escaparHTML(item.observacao || "Sem observações.")}</p>
            <small>
              ${formatarData(item.criado_em)}
              às ${formatarHorario(item.criado_em)}
            </small>
          </div>
        </article>
      `).join("");
    } catch (erro) {
      lista.innerHTML = `
        <p class="historico-pedido-erro">
          Não foi possível carregar o histórico.
        </p>
      `;
      console.error("Erro ao carregar histórico:", erro);
    }
  }

  function notificacaoEstaLida(notificacao) {
    return (
      notificacao.lida === true ||
      notificacao.lida === 1 ||
      notificacao.lida === "1" ||
      Boolean(notificacao.lida_em)
    );
  }

  function atualizarIndicadorNotificacoes() {
    const naoLidas = notificacoes.filter(
      (notificacao) => !notificacaoEstaLida(notificacao)
    ).length;

    if (elementos.totalNotificacoes) {
      elementos.totalNotificacoes.textContent = `${naoLidas} não lida(s)`;
    }

    if (elementos.indicadorNotificacoes) {
      elementos.indicadorNotificacoes.hidden = naoLidas === 0;
    }
  }

  function renderizarNotificacoes() {
    atualizarIndicadorNotificacoes();

    if (!elementos.listaNotificacoes) return;

    if (!notificacoes.length) {
      elementos.listaNotificacoes.innerHTML = `
        <p class="notificacoes-vazio">
          Você não possui notificações.
        </p>
      `;
      return;
    }

    elementos.listaNotificacoes.innerHTML = notificacoes.map((notificacao) => {
      const lida = notificacaoEstaLida(notificacao);
      const id = Number(notificacao.id);
      const titulo = escaparHTML(
        obterValor(notificacao, ["titulo", "tipo"], "Notificação")
      );
      const mensagem = escaparHTML(
        obterValor(notificacao, ["mensagem", "descricao"], "")
      );
      const data = obterValor(
        notificacao,
        ["criada_em", "created_at", "data"],
        null
      );

      return `
        <article class="notificacao-item ${lida ? "lida" : "nao-lida"}">
          <div class="notificacao-conteudo">
            <strong>${titulo}</strong>
            <p>${mensagem}</p>
            <small>${formatarData(data)}</small>
          </div>
          <div class="notificacao-acoes">
            ${!lida ? `
              <button type="button" data-notificacao-acao="ler"
                data-id="${id}" aria-label="Marcar como lida">
                <i class="fa-solid fa-check"></i>
              </button>
            ` : ""}
            <button type="button" data-notificacao-acao="excluir"
              data-id="${id}" aria-label="Excluir notificação">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  async function carregarNotificacoes() {
    if (modoVisualizacao) {
      notificacoes = dadosDemonstracao.notificacoes.map((item) => ({ ...item }));
      renderizarNotificacoes();
      return;
    }

    try {
      const resposta = await painelApi.buscarNotificacoesColaborador();
      notificacoes = obterLista(resposta, ["notificacoes", "dados"]);
      renderizarNotificacoes();
    } catch (erro) {
      console.error("Erro ao carregar notificações:", erro);
    }
  }

  elementos.btnNotificacoes?.addEventListener("click", (evento) => {
    evento.stopPropagation();

    if (elementos.painelNotificacoes) {
      elementos.painelNotificacoes.hidden = !elementos.painelNotificacoes.hidden;
    }
  });

  document.addEventListener("click", (evento) => {
    if (
      elementos.painelNotificacoes &&
      elementos.btnNotificacoes &&
      !elementos.painelNotificacoes.contains(evento.target) &&
      !elementos.btnNotificacoes.contains(evento.target)
    ) {
      elementos.painelNotificacoes.hidden = true;
    }
  });

  elementos.listaNotificacoes?.addEventListener("click", async (evento) => {
    const botao = evento.target.closest("[data-notificacao-acao][data-id]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const acao = botao.dataset.notificacaoAcao;

    try {
      if (modoVisualizacao && acao === "ler") {
        const notificacao = notificacoes.find((item) => Number(item.id) === id);
        if (notificacao) notificacao.lida = true;
      } else if (modoVisualizacao && acao === "excluir") {
        notificacoes = notificacoes.filter(
          (notificacao) => Number(notificacao.id) !== id
        );
      } else if (acao === "ler") {
        await painelApi.marcarNotificacaoComoLida(id);

        const notificacao = notificacoes.find((item) => Number(item.id) === id);
        if (notificacao) notificacao.lida = true;
      } else if (acao === "excluir") {
        await painelApi.excluirNotificacao(id);

        notificacoes = notificacoes.filter(
          (item) => Number(item.id) !== id
        );
      }

      renderizarNotificacoes();
    } catch (erro) {
      mostrarFeedback(erro.message, "erro");
    }
  });

  elementos.btnMarcarTodasLidas?.addEventListener("click", async () => {
    try {
      if (!modoVisualizacao) {
        await painelApi.marcarTodasNotificacoesComoLidas();
      }

      notificacoes.forEach((notificacao) => {
        notificacao.lida = true;
      });

      renderizarNotificacoes();
    } catch (erro) {
      mostrarFeedback(erro.message, "erro");
    }
  });

  function fecharSidebar() {
    elementos.sidebar?.classList.remove("aberto");
    elementos.sidebarOverlay?.classList.remove("ativo");
  }

  elementos.btnMenuMobile?.addEventListener("click", () => {
    elementos.sidebar?.classList.toggle("aberto");
    elementos.sidebarOverlay?.classList.toggle("ativo");
  });

  elementos.btnFecharSidebar?.addEventListener("click", fecharSidebar);
  elementos.sidebarOverlay?.addEventListener("click", fecharSidebar);

  document.addEventListener("click", (evento) => {
    if (
      window.innerWidth <= 768 &&
      elementos.sidebar &&
      elementos.btnMenuMobile &&
      !elementos.sidebar.contains(evento.target) &&
      !elementos.btnMenuMobile.contains(evento.target)
    ) {
      fecharSidebar();
    }
  });

  elementos.btnSair?.addEventListener("click", () => {
    if (!window.confirm("Deseja realmente sair da sua conta?")) return;
    painelApi.encerrarSessao();
  });

  async function inicializar() {
    if (window.bootstrap && elementos.modal) {
      modalDetalhes = new bootstrap.Modal(elementos.modal);
    }

    if (modoVisualizacao) {
      atualizarNomePerfil(dadosDemonstracao.perfil);
      await carregarPedidos();
      await carregarNotificacoes();
      return;
    }

    try {
      const sessao = painelApi.obterSessao();

      if (!sessao || sessao.usuario?.tipo !== "colaborador") {
        throw new Error("Sessão inválida. Faça login novamente.");
      }

      const respostaPerfil = await painelApi.buscarPerfilColaborador();
      const perfil = obterObjeto(respostaPerfil, ["usuario"]);

      atualizarNomePerfil(
        Object.keys(perfil).length ? perfil : respostaPerfil
      );

      await Promise.all([carregarPedidos(), carregarNotificacoes()]);
    } catch (erro) {
      mostrarFeedback(erro.message, "erro");
    }
  }

  inicializar();
});
