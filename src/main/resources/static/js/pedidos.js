(function () {
  let pedidoAtual = null;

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

  async function novoPedidoEmMemoria() {
    const estado = await Armazenamento.carregarEstado();
    return {
      id: null,
      numero: Armazenamento.proximoNumeroPedido(estado),
      clienteId: null,
      clienteNome: '',
      telefone: '',
      endereco: '',
      itens: [],
      status: 'Aberto',
      dataHora: new Date().toISOString()
    };
  }

  function atualizarResumo() {
    const subtotal = CalculadoraPedidoWeb.calcularSubtotal(pedidoAtual);
    const desconto = CalculadoraPedidoWeb.calcularDesconto(pedidoAtual, CalculadoraPedidoWeb.estrategiaDescontoValorAlto);
    const total = CalculadoraPedidoWeb.calcularTotal(pedidoAtual, CalculadoraPedidoWeb.estrategiaDescontoValorAlto);

    document.getElementById('resumo-cliente').textContent = pedidoAtual.clienteNome || '-';
    document.getElementById('resumo-qtd-itens').textContent = pedidoAtual.itens.reduce((acc, item) => acc + Number(item.quantidade), 0);
    document.getElementById('resumo-subtotal').textContent = Validacao.formatarMoedaBR(subtotal);
    document.getElementById('resumo-desconto').textContent = `- ${Validacao.formatarMoedaBR(desconto)}`;
    document.getElementById('resumo-total').textContent = Validacao.formatarMoedaBR(total);

    const infoDesconto = document.getElementById('info-desconto-aplicado');
    const infoFaltante = document.getElementById('info-desconto-faltante');
    if (subtotal >= CalculadoraPedidoWeb.LIMITE_DESCONTO) {
      infoDesconto.classList.remove('oculto');
      infoFaltante.classList.add('oculto');
    } else {
      infoDesconto.classList.add('oculto');
      const falta = CalculadoraPedidoWeb.arredondar2(CalculadoraPedidoWeb.LIMITE_DESCONTO - subtotal);
      infoFaltante.textContent = `[i] Faltam ${Validacao.formatarMoedaBR(falta)} para este pedido ganhar desconto.`;
      infoFaltante.classList.remove('oculto');
    }

    return { subtotal, desconto, total };
  }

  function renderizarItens() {
    const tbody = document.getElementById('tabela-itens-pedido');
    const vazio = document.getElementById('mensagem-vazia-itens');
    tbody.innerHTML = '';

    if (!pedidoAtual.itens.length) {
      vazio.classList.remove('oculto');
    } else {
      vazio.classList.add('oculto');
    }

    pedidoAtual.itens.forEach((item, indice) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${indice + 1}</td>
        <td>${item.nomeProduto}</td>
        <td>${item.categoria}</td>
        <td class="texto-direita">${Validacao.formatarMoedaBR(item.precoUnitario).replace('R$', '').trim()}</td>
        <td class="texto-direita">${item.quantidade}</td>
        <td class="texto-direita">${Validacao.formatarMoedaBR(item.subtotal).replace('R$', '').trim()}</td>
        <td>
          <span class="link-acao" data-acao="alterar" data-id="${item.produtoId}">Alterar qtd.</span> ·
          <span class="link-acao" data-acao="remover" data-id="${item.produtoId}">Remover</span>
        </td>
      `;
      tbody.appendChild(tr);
    });

    document.getElementById('contador-itens').textContent = `${pedidoAtual.itens.length} itens`;
    atualizarResumo();
  }

  async function preencherClientes() {
    const estado = await Armazenamento.carregarEstado();
    const select = document.getElementById('cliente-pedido');
    select.innerHTML = '<option value="">Selecione ou busque um cliente...</option>';
    (estado.clientes || []).forEach((cliente) => {
      const option = document.createElement('option');
      option.value = cliente.id;
      option.textContent = `${cliente.nome} — ${Validacao.formatarTelefone(cliente.telefone)}`;
      select.appendChild(option);
    });
  }

  async function preencherProdutos() {
    const estado = await Armazenamento.carregarEstado();
    const select = document.getElementById('produto-item');
    select.innerHTML = '<option value="">Selecione o produto...</option>';
    (estado.produtos || []).forEach((produto) => {
      const option = document.createElement('option');
      option.value = produto.id;
      option.textContent = `${produto.nome} (${produto.categoria})`;
      select.appendChild(option);
    });
  }

  async function atualizarClienteSelecionado() {
    const estado = await Armazenamento.carregarEstado();
    const idCliente = Number(document.getElementById('cliente-pedido').value || 0);
    const cliente = (estado.clientes || []).find((item) => item.id === idCliente);
    pedidoAtual.clienteId = cliente ? cliente.id : null;
    pedidoAtual.clienteNome = cliente ? cliente.nome : '';
    pedidoAtual.telefone = cliente ? cliente.telefone : '';
    pedidoAtual.endereco = cliente ? cliente.endereco : '';

    document.getElementById('telefone-cliente-pedido').value = cliente ? Validacao.formatarTelefone(cliente.telefone) : '';
    document.getElementById('endereco-pedido').value = cliente ? cliente.endereco : '';
    document.getElementById('erro-cliente-pedido').classList.toggle('oculto', !!cliente);
    atualizarResumo();
  }

  async function atualizarPrecoProduto() {
    const estado = await Armazenamento.carregarEstado();
    const idProduto = Number(document.getElementById('produto-item').value || 0);
    const produto = (estado.produtos || []).find((item) => item.id === idProduto);
    document.getElementById('preco-produto-item').value = produto ? Validacao.formatarMoedaBR(produto.preco) : 'R$ 0,00';
    document.getElementById('erro-produto-item').classList.toggle('oculto', !!produto);
  }

  function alterarQuantidade(delta) {
    const input = document.getElementById('quantidade-item');
    const atual = Number(input.value || 1);
    const proximo = Math.max(1, atual + delta);
    input.value = proximo;
  }

  async function adicionarItem() {
    const estado = await Armazenamento.carregarEstado();
    const idProduto = Number(document.getElementById('produto-item').value || 0);
    const quantidade = Number(document.getElementById('quantidade-item').value || 0);
    const produto = (estado.produtos || []).find((item) => item.id === idProduto);

    document.getElementById('erro-produto-item').classList.toggle('oculto', !!produto);
    document.getElementById('erro-quantidade-item').classList.toggle('oculto', Number.isInteger(quantidade) && quantidade > 0);

    if (!produto || !Number.isInteger(quantidade) || quantidade <= 0) {
      return;
    }

    const existente = pedidoAtual.itens.find((item) => item.produtoId === produto.id);
    if (existente) {
      existente.quantidade += quantidade;
      existente.subtotal = CalculadoraPedidoWeb.arredondar2(existente.precoUnitario * existente.quantidade);
    } else {
      pedidoAtual.itens.push({
        produtoId: produto.id,
        nomeProduto: produto.nome,
        categoria: produto.categoria,
        precoUnitario: Number(produto.preco),
        quantidade,
        subtotal: CalculadoraPedidoWeb.arredondar2(Number(produto.preco) * quantidade)
      });
    }

    document.getElementById('quantidade-item').value = '1';
    renderizarItens();
  }

  function removerItem(idProduto) {
    pedidoAtual.itens = pedidoAtual.itens.filter((item) => item.produtoId !== idProduto);
    renderizarItens();
  }

  function alterarQuantidadeItem(idProduto) {
    const item = pedidoAtual.itens.find((it) => it.produtoId === idProduto);
    if (!item) return;
    const entrada = window.prompt('Informe a nova quantidade (inteiro maior que zero):', String(item.quantidade));
    if (entrada === null) return;
    const novaQtd = Number(entrada);
    if (!Number.isInteger(novaQtd) || novaQtd <= 0) {
      window.alert('Quantidade deve ser inteira e maior que zero.');
      return;
    }
    item.quantidade = novaQtd;
    item.subtotal = CalculadoraPedidoWeb.arredondar2(item.precoUnitario * item.quantidade);
    renderizarItens();
  }

  function resumoItensPedido(pedido) {
    return (pedido.itens || []).map((item) => `${item.quantidade}x ${item.nomeProduto}`).join(' · ');
  }

  async function finalizarPedido() {
    const status = document.getElementById('status-pedido').value;
    const gerarEntrega = document.getElementById('gerar-entrega').checked;

    if (!pedidoAtual.clienteId) {
      window.alert('Selecione um cliente antes de finalizar.');
      return;
    }
    if (!pedidoAtual.itens.length) {
      window.alert('Adicione pelo menos um item ao pedido.');
      return;
    }

    const totais = atualizarResumo();

    await Armazenamento.atualizarEstado((estado) => {
      const novoId = Armazenamento.proximoId(estado.pedidos || []);
      const numero = Armazenamento.proximoNumeroPedido(estado);
      const cliente = (estado.clientes || []).find((c) => c.id === pedidoAtual.clienteId);
      const pedidoSalvo = {
        id: novoId,
        numero,
        clienteId: pedidoAtual.clienteId,
        clienteNome: cliente?.nome || pedidoAtual.clienteNome,
        telefone: pedidoAtual.telefone,
        endereco: pedidoAtual.endereco,
        status,
        itens: pedidoAtual.itens.map((item) => ({ ...item })),
        subtotal: totais.subtotal,
        desconto: totais.desconto,
        total: totais.total,
        dataHora: new Date().toISOString()
      };
      estado.pedidos = estado.pedidos || [];
      estado.pedidos.push(pedidoSalvo);

      if (gerarEntrega) {
        estado.entregas = estado.entregas || [];
        const entrega = {
          id: Armazenamento.proximoId(estado.entregas),
          codigo: Armazenamento.proximoCodigoEntrega(estado),
          pedidoId: pedidoSalvo.id,
          numeroPedido: pedidoSalvo.numero,
          clienteId: pedidoSalvo.clienteId,
          clienteNome: pedidoSalvo.clienteNome,
          telefone: pedidoSalvo.telefone,
          endereco: pedidoSalvo.endereco,
          total: pedidoSalvo.total,
          situacao: 'Pendente',
          statusPedido: pedidoSalvo.status,
          itensResumo: resumoItensPedido(pedidoSalvo),
          dataHora: pedidoSalvo.dataHora
        };
        estado.entregas.push(entrega);
      }

      return estado;
    });

    const estadoFinal = await Armazenamento.carregarEstado();
    const ultimoPedido = estadoFinal.pedidos.slice(-1)[0];
    window.alert(`Pedido ${ultimoPedido.numero} registrado com sucesso.`);
    await reiniciarPedido();
  }

  async function reiniciarPedido() {
    pedidoAtual = await novoPedidoEmMemoria();
    document.getElementById('titulo-pedido').textContent = `Novo pedido — Nº ${pedidoAtual.numero}`;
    document.getElementById('cliente-pedido').value = '';
    document.getElementById('telefone-cliente-pedido').value = '';
    document.getElementById('endereco-pedido').value = '';
    document.getElementById('produto-item').value = '';
    document.getElementById('preco-produto-item').value = 'R$ 0,00';
    document.getElementById('quantidade-item').value = '1';
    document.getElementById('status-pedido').value = 'Aberto';
    document.getElementById('gerar-entrega').checked = false;
    document.getElementById('erro-cliente-pedido').classList.add('oculto');
    document.getElementById('erro-produto-item').classList.add('oculto');
    document.getElementById('erro-quantidade-item').classList.add('oculto');
    renderizarItens();
  }

  function configurarEventos() {
    document.getElementById('btn-sair').addEventListener('click', async () => {
      await Armazenamento.atualizarEstado((estado) => {
        estado.sessao.usuarioLogado = null;
        return estado;
      });
      window.location.href = 'index.html';
    });

    document.getElementById('cliente-pedido').addEventListener('change', () => atualizarClienteSelecionado().catch((e) => window.alert(e.message)));
    document.getElementById('produto-item').addEventListener('change', () => atualizarPrecoProduto().catch((e) => window.alert(e.message)));
    document.getElementById('btn-qtd-menos').addEventListener('click', () => alterarQuantidade(-1));
    document.getElementById('btn-qtd-mais').addEventListener('click', () => alterarQuantidade(1));
    document.getElementById('btn-adicionar-item').addEventListener('click', () => adicionarItem().catch((e) => window.alert(e.message)));
    document.getElementById('btn-ir-clientes').addEventListener('click', () => {
      window.location.href = 'clientes.html';
    });

    document.getElementById('tabela-itens-pedido').addEventListener('click', (evento) => {
      const alvo = evento.target.closest('[data-acao]');
      if (!alvo) return;
      const id = Number(alvo.dataset.id);
      if (alvo.dataset.acao === 'remover') {
        removerItem(id);
      } else if (alvo.dataset.acao === 'alterar') {
        alterarQuantidadeItem(id);
      }
    });

    document.getElementById('btn-finalizar-pedido').addEventListener('click', () => finalizarPedido().catch((e) => window.alert(e.message || 'Falha ao finalizar pedido.')));
    document.getElementById('btn-limpar-itens').addEventListener('click', () => {
      pedidoAtual.itens = [];
      renderizarItens();
    });
    document.getElementById('btn-cancelar-pedido').addEventListener('click', () => {
      if (window.confirm('Deseja descartar este pedido?')) {
        reiniciarPedido().catch((e) => window.alert(e.message));
      }
    });
    document.getElementById('btn-historico-pedidos').addEventListener('click', () => {
      window.alert('Os pedidos registrados podem ser visualizados na tela de Menu principal e Entregas.');
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const estado = await Armazenamento.carregarEstado();
      if (bloquearSemLogin(estado)) return;
      preencherCabecalho(estado);
      await preencherClientes();
      await preencherProdutos();
      pedidoAtual = await novoPedidoEmMemoria();
      configurarEventos();
      await reiniciarPedido();
    } catch (erro) {
      console.error(erro);
      window.alert(erro.message || 'Não foi possível carregar a tela de pedidos.');
    }
  });
})();
