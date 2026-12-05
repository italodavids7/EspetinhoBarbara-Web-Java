(function () {
  let idEditando = null;
  let textoBusca = '';
  let categoriaFiltro = 'Todas';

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
    const alerta = document.getElementById('alerta-produtos');
    alerta.textContent = texto;
    alerta.classList.remove('oculto', 'sucesso', 'erro');
    alerta.classList.add(tipo === 'erro' ? 'erro' : 'sucesso');
  }

  function limparMensagem() {
    document.getElementById('alerta-produtos').classList.add('oculto');
  }

  function limparFormulario() {
    idEditando = null;
    document.getElementById('codigo-produto').value = '(automático)';
    document.getElementById('nome-produto').value = '';
    document.getElementById('preco-produto').value = '';
    document.getElementById('categoria-produto').value = '';
    document.getElementById('titulo-form-produto').textContent = 'Cadastro de produto';
  }

  function validarFormulario() {
    const nome = document.getElementById('nome-produto').value.trim();
    const precoTexto = document.getElementById('preco-produto').value.trim();
    const categoria = document.getElementById('categoria-produto').value.trim();

    const erroNome = document.getElementById('erro-nome-produto');
    const erroPreco = document.getElementById('erro-preco-produto');
    const erroCategoria = document.getElementById('erro-categoria-produto');
    [erroNome, erroPreco, erroCategoria].forEach((el) => el.classList.add('oculto'));

    let valido = true;
    if (!Validacao.validarCampoObrigatorio(nome)) {
      erroNome.classList.remove('oculto');
      valido = false;
    }
    if (!Validacao.validarPrecoPositivo(precoTexto)) {
      erroPreco.classList.remove('oculto');
      valido = false;
    }
    if (!Validacao.validarCampoObrigatorio(categoria)) {
      erroCategoria.classList.remove('oculto');
      valido = false;
    }

    return {
      valido,
      nome,
      preco: Validacao.converterTextoParaDecimal(precoTexto),
      categoria
    };
  }

  function filtrarProdutos(produtos) {
    return produtos.filter((produto) => {
      const atendeTexto = !textoBusca || Validacao.normalizarTexto(produto.nome).includes(Validacao.normalizarTexto(textoBusca));
      const atendeCategoria = categoriaFiltro === 'Todas' || produto.categoria === categoriaFiltro;
      return atendeTexto && atendeCategoria;
    });
  }

  async function renderizarTabela() {
    const estado = await Armazenamento.carregarEstado();
    const produtos = filtrarProdutos(estado.produtos || []);
    document.getElementById('contador-produtos').textContent = `${produtos.length} produtos`;
    const tbody = document.getElementById('tabela-produtos');
    const vazio = document.getElementById('mensagem-vazia-produtos');
    const semResultado = document.getElementById('mensagem-sem-resultado-produtos');
    tbody.innerHTML = '';

    if (!produtos.length) {
      vazio.classList.toggle('oculto', Boolean(textoBusca || categoriaFiltro !== 'Todas'));
      semResultado.classList.toggle('oculto', !(textoBusca || categoriaFiltro !== 'Todas'));
      return;
    }

    vazio.classList.add('oculto');
    semResultado.classList.add('oculto');

    produtos.forEach((produto) => {
      const tr = document.createElement('tr');
      if (idEditando === produto.id) tr.classList.add('linha-selecionada');
      tr.innerHTML = `
        <td>${produto.id}</td>
        <td>${produto.nome}</td>
        <td>${produto.categoria}</td>
        <td class="texto-direita">${Validacao.formatarMoedaBR(produto.preco).replace('R$', '').trim()}</td>
        <td>
          <span class="link-acao" data-acao="editar" data-id="${produto.id}">Editar</span> ·
          <span class="link-acao" data-acao="excluir" data-id="${produto.id}">Excluir</span>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  async function carregarNoFormulario(id) {
    const estado = await Armazenamento.carregarEstado();
    const produto = (estado.produtos || []).find((item) => item.id === id);
    if (!produto) return;
    idEditando = id;
    document.getElementById('codigo-produto').value = produto.id;
    document.getElementById('nome-produto').value = produto.nome;
    document.getElementById('preco-produto').value = Number(produto.preco).toFixed(2).replace('.', ',');
    document.getElementById('categoria-produto').value = produto.categoria;
    document.getElementById('titulo-form-produto').textContent = `Edição de produto (cód. ${produto.id})`;
    await renderizarTabela();
  }

  async function excluirProduto(id) {
    const estado = await Armazenamento.carregarEstado();
    const usadoEmPedido = (estado.pedidos || []).some((pedido) =>
      (pedido.itens || []).some((item) => Number(item.produtoId) === Number(id))
    );
    if (usadoEmPedido) {
      mostrarMensagem('Produto presente em pedidos não pode ser excluído.', 'erro');
      return;
    }
    if (!window.confirm('Deseja realmente excluir este produto?')) {
      return;
    }

    await Armazenamento.atualizarEstado((estadoAtual) => {
      estadoAtual.produtos = (estadoAtual.produtos || []).filter((produto) => produto.id !== id);
      return estadoAtual;
    });

    limparFormulario();
    mostrarMensagem('Produto excluído com sucesso.', 'sucesso');
    await renderizarTabela();
  }

  async function salvarProduto() {
    const dados = validarFormulario();
    if (!dados.valido) {
      mostrarMensagem('Não foi possível salvar: corrija os campos destacados no formulário.', 'erro');
      return;
    }

    await Armazenamento.atualizarEstado((estado) => {
      estado.produtos = estado.produtos || [];
      if (idEditando) {
        const indice = estado.produtos.findIndex((produto) => produto.id === idEditando);
        if (indice >= 0) {
          estado.produtos[indice] = { ...estado.produtos[indice], ...dados };
        }
      } else {
        const novoId = Armazenamento.proximoId(estado.produtos);
        estado.produtos.push({ id: novoId, ...dados });
      }
      return estado;
    });

    mostrarMensagem(idEditando ? 'Produto atualizado com sucesso.' : 'Produto cadastrado com sucesso.', 'sucesso');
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

    document.getElementById('btn-salvar-produto').addEventListener('click', async () => {
      try {
        await salvarProduto();
      } catch (erro) {
        mostrarMensagem(erro.message || 'Falha ao salvar produto.', 'erro');
      }
    });

    document.getElementById('btn-cancelar-produto').addEventListener('click', () => {
      limparFormulario();
      limparMensagem();
    });
    document.getElementById('btn-novo-produto').addEventListener('click', () => {
      limparFormulario();
      limparMensagem();
    });
    document.getElementById('btn-excluir-produto').addEventListener('click', async () => {
      if (!idEditando) {
        mostrarMensagem('Selecione um produto na lista.', 'erro');
        return;
      }
      try {
        await excluirProduto(idEditando);
      } catch (erro) {
        mostrarMensagem(erro.message || 'Falha ao excluir produto.', 'erro');
      }
    });

    document.getElementById('btn-filtrar-produto').addEventListener('click', async () => {
      textoBusca = document.getElementById('busca-produto').value.trim();
      categoriaFiltro = document.getElementById('filtro-categoria').value;
      await renderizarTabela();
    });

    document.getElementById('tabela-produtos').addEventListener('click', async (evento) => {
      const alvo = evento.target.closest('[data-acao]');
      if (!alvo) return;
      const id = Number(alvo.dataset.id);
      try {
        if (alvo.dataset.acao === 'editar') {
          await carregarNoFormulario(id);
        } else if (alvo.dataset.acao === 'excluir') {
          await excluirProduto(id);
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
      mostrarMensagem(erro.message || 'Falha ao carregar produtos.', 'erro');
    }
  });
})();
