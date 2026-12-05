(function () {
  let idEditando = null;
  let filtroAtual = '';

  function bloquearSemLogin(estado) {
    if (!estado.sessao?.usuarioLogado) {
      window.location.href = 'index.html';
      return true;
    }
    return false;
  }

  function preencherCabecalho(estado) {
    document.querySelectorAll('[data-usuario-logado]').forEach((el) => { el.textContent = estado.sessao.usuarioLogado; });
    document.querySelectorAll('[data-data-atual]').forEach((el) => {
      el.textContent = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
    });
  }

  function mostrarMensagem(texto, tipo) {
    const alerta = document.getElementById('alerta-clientes');
    alerta.textContent = texto;
    alerta.classList.remove('oculto', 'sucesso', 'erro');
    alerta.classList.add(tipo === 'erro' ? 'erro' : 'sucesso');
  }

  function limparMensagem() {
    document.getElementById('alerta-clientes').classList.add('oculto');
  }

  function limparFormulario() {
    idEditando = null;
    document.getElementById('codigo-cliente').value = '(automático)';
    document.getElementById('nome-cliente').value = '';
    document.getElementById('telefone-cliente').value = '';
    document.getElementById('endereco-cliente').value = '';
    document.getElementById('titulo-form-cliente').textContent = 'Cadastro de cliente';
  }

  function validarFormulario() {
    const nome = document.getElementById('nome-cliente').value.trim();
    const telefone = document.getElementById('telefone-cliente').value.trim();
    const endereco = document.getElementById('endereco-cliente').value.trim();

    const erroNome = document.getElementById('erro-nome-cliente');
    const erroTelefone = document.getElementById('erro-telefone-cliente');
    const erroEndereco = document.getElementById('erro-endereco-cliente');
    [erroNome, erroTelefone, erroEndereco].forEach((el) => el.classList.add('oculto'));

    let valido = true;
    if (!Validacao.validarCampoObrigatorio(nome)) {
      erroNome.classList.remove('oculto');
      valido = false;
    }
    if (!Validacao.validarTelefoneComDDD(telefone)) {
      erroTelefone.classList.remove('oculto');
      valido = false;
    }
    if (!Validacao.validarCampoObrigatorio(endereco)) {
      erroEndereco.classList.remove('oculto');
      valido = false;
    }

    return { valido, nome, telefone: Validacao.limparApenasNumeros(telefone), endereco };
  }

  function listaFiltrada(clientes) {
    if (!filtroAtual) return clientes;
    const termo = Validacao.normalizarTexto(filtroAtual);
    return clientes.filter((cliente) => {
      const nome = Validacao.normalizarTexto(cliente.nome);
      const telefone = Validacao.limparApenasNumeros(cliente.telefone);
      return nome.includes(termo) || telefone.includes(Validacao.limparApenasNumeros(termo));
    });
  }

  async function renderizarTabela() {
    const estado = await Armazenamento.carregarEstado();
    const clientes = listaFiltrada(estado.clientes || []);
    const tbody = document.getElementById('tabela-clientes');
    const vazio = document.getElementById('mensagem-vazia-clientes');
    const semResultado = document.getElementById('mensagem-sem-resultado-clientes');
    document.getElementById('contador-clientes').textContent = `${clientes.length} registros`;

    tbody.innerHTML = '';
    if (!clientes.length) {
      vazio.classList.toggle('oculto', Boolean(filtroAtual));
      semResultado.classList.toggle('oculto', !filtroAtual);
      return;
    }

    vazio.classList.add('oculto');
    semResultado.classList.add('oculto');

    clientes.forEach((cliente) => {
      const tr = document.createElement('tr');
      if (idEditando === cliente.id) {
        tr.classList.add('linha-selecionada');
      }
      tr.innerHTML = `
        <td>${cliente.id}</td>
        <td>${cliente.nome}</td>
        <td>${Validacao.formatarTelefone(cliente.telefone)}</td>
        <td>${cliente.endereco}</td>
        <td>
          <span class="link-acao" data-acao="editar" data-id="${cliente.id}">Editar</span> ·
          <span class="link-acao" data-acao="excluir" data-id="${cliente.id}">Excluir</span>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  async function carregarNoFormulario(id) {
    const estado = await Armazenamento.carregarEstado();
    const cliente = (estado.clientes || []).find((item) => item.id === id);
    if (!cliente) return;
    idEditando = id;
    document.getElementById('codigo-cliente').value = cliente.id;
    document.getElementById('nome-cliente').value = cliente.nome;
    document.getElementById('telefone-cliente').value = Validacao.formatarTelefone(cliente.telefone);
    document.getElementById('endereco-cliente').value = cliente.endereco;
    document.getElementById('titulo-form-cliente').textContent = `Edição de cliente (cód. ${cliente.id})`;
    await renderizarTabela();
  }

  async function excluirCliente(id) {
    const estado = await Armazenamento.carregarEstado();
    const pedidosVinculados = (estado.pedidos || []).some((pedido) => Number(pedido.clienteId) === Number(id));
    if (pedidosVinculados) {
      mostrarMensagem('Não é possível excluir: cliente possui pedidos vinculados.', 'erro');
      return;
    }

    if (!window.confirm('Deseja realmente excluir o cliente selecionado?')) {
      return;
    }

    await Armazenamento.atualizarEstado((estadoAtual) => {
      estadoAtual.clientes = (estadoAtual.clientes || []).filter((cliente) => cliente.id !== id);
      return estadoAtual;
    });

    limparFormulario();
    mostrarMensagem('Cliente excluído com sucesso.', 'sucesso');
    await renderizarTabela();
  }

  async function salvarCliente() {
    const dados = validarFormulario();
    if (!dados.valido) {
      mostrarMensagem('Corrija os campos do formulário para continuar.', 'erro');
      return;
    }

    await Armazenamento.atualizarEstado((estado) => {
      estado.clientes = estado.clientes || [];
      if (idEditando) {
        const indice = estado.clientes.findIndex((cliente) => cliente.id === idEditando);
        if (indice >= 0) {
          estado.clientes[indice] = { ...estado.clientes[indice], ...dados };
        }
      } else {
        const novoId = Armazenamento.proximoId(estado.clientes);
        estado.clientes.push({ id: novoId, ...dados });
      }
      return estado;
    });

    mostrarMensagem(idEditando ? 'Cliente atualizado com sucesso.' : 'Cliente cadastrado com sucesso.', 'sucesso');
    limparFormulario();
    await renderizarTabela();
  }

  function configurarEventos() {
    document.getElementById('btn-sair').addEventListener('click', async () => {
      await Armazenamento.atualizarEstado((estado) => {
        estado.sessao.usuarioLogado = null;
        return estado;
      });
      window.location.href = 'index.html';
    });

    document.getElementById('btn-salvar-cliente').addEventListener('click', async () => {
      try {
        await salvarCliente();
      } catch (erro) {
        mostrarMensagem(erro.message || 'Falha ao salvar cliente.', 'erro');
      }
    });

    document.getElementById('btn-limpar-cliente').addEventListener('click', () => {
      limparFormulario();
      limparMensagem();
    });
    document.getElementById('btn-novo-cliente').addEventListener('click', () => {
      limparFormulario();
      limparMensagem();
    });

    document.getElementById('btn-excluir-cliente').addEventListener('click', async () => {
      if (!idEditando) {
        mostrarMensagem('Selecione um cliente na lista.', 'erro');
        return;
      }
      try {
        await excluirCliente(idEditando);
      } catch (erro) {
        mostrarMensagem(erro.message || 'Falha ao excluir cliente.', 'erro');
      }
    });

    document.getElementById('btn-buscar-cliente').addEventListener('click', async () => {
      filtroAtual = document.getElementById('busca-cliente').value.trim();
      await renderizarTabela();
    });

    document.getElementById('btn-limpar-busca').addEventListener('click', async () => {
      filtroAtual = '';
      document.getElementById('busca-cliente').value = '';
      await renderizarTabela();
    });

    document.getElementById('tabela-clientes').addEventListener('click', async (evento) => {
      const botao = evento.target.closest('[data-acao]');
      if (!botao) return;
      const id = Number(botao.dataset.id);

      try {
        if (botao.dataset.acao === 'editar') {
          await carregarNoFormulario(id);
        } else if (botao.dataset.acao === 'excluir') {
          await excluirCliente(id);
        }
      } catch (erro) {
        mostrarMensagem(erro.message || 'Falha ao processar ação.', 'erro');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const estado = await Armazenamento.carregarEstado();
      if (bloquearSemLogin(estado)) return;
      preencherCabecalho(estado);
      configurarEventos();
      limparFormulario();
      await renderizarTabela();
    } catch (erro) {
      console.error(erro);
      mostrarMensagem(erro.message || 'Falha ao carregar clientes.', 'erro');
    }
  });
})();
