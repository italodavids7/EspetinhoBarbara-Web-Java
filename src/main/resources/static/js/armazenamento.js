(function () {
  const CHAVE_SESSAO = 'espetinho_barbara_sessao';

  function clonar(objeto) {
    return JSON.parse(JSON.stringify(objeto));
  }

  function normalizarTexto(valor) {
    return String(valor || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_');
  }

  function titulo(valor) {
    return String(valor || '')
      .toLowerCase()
      .split(' ')
      .map((parte) => (parte ? parte[0].toUpperCase() + parte.slice(1) : ''))
      .join(' ');
  }

  function formatarCategoriaParaTela(categoria) {
    const base = String(categoria || '').replace('_', ' ').toLowerCase();
    if (base === 'acompanhamento') return 'Acompanhamento';
    if (base === 'espetinho') return 'Espetinho';
    if (base === 'bebida') return 'Bebida';
    return 'Outros';
  }

  function formatarStatusParaTela(status) {
    const base = String(status || '').replace('_', ' ').toLowerCase();
    return titulo(base);
  }

  async function requisicao(metodo, url, corpo) {
    const opcoes = {
      method: metodo,
      headers: { Accept: 'application/json' }
    };

    if (corpo !== undefined) {
      opcoes.headers['Content-Type'] = 'application/json';
      opcoes.body = JSON.stringify(corpo);
    }

    const resposta = await fetch(url, opcoes);

    if (resposta.status === 204) {
      return null;
    }

    let json = null;
    const texto = await resposta.text();
    if (texto) {
      try {
        json = JSON.parse(texto);
      } catch (erro) {
        throw new Error('Resposta inválida do servidor.');
      }
    }

    if (!resposta.ok) {
      throw new Error((json && json.mensagem) || `Erro HTTP ${resposta.status}`);
    }

    return json;
  }

  function carregarSessaoLocal() {
    const texto = localStorage.getItem(CHAVE_SESSAO);
    if (!texto) {
      return {
        usuarioLogado: null,
        lembrarUsuario: true,
        usuarioLembrado: 'admin'
      };
    }

    try {
      const sessao = JSON.parse(texto);
      return {
        usuarioLogado: sessao.usuarioLogado || null,
        lembrarUsuario: sessao.lembrarUsuario !== false,
        usuarioLembrado: sessao.usuarioLembrado || 'admin'
      };
    } catch (erro) {
      return {
        usuarioLogado: null,
        lembrarUsuario: true,
        usuarioLembrado: 'admin'
      };
    }
  }

  function salvarSessaoLocal(sessao) {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  }

  function mapearProdutosTela(produtosApi) {
    return (produtosApi || []).map((produto) => ({
      ...produto,
      categoria: formatarCategoriaParaTela(produto.categoria)
    }));
  }

  function mapearPedidosTela(pedidosApi) {
    return (pedidosApi || []).map((pedido) => ({
      ...pedido,
      status: formatarStatusParaTela(pedido.status),
      itens: (pedido.itens || []).map((item) => ({
        ...item,
        categoria: formatarCategoriaParaTela(item.categoria)
      }))
    }));
  }

  function mapearEntregasTela(entregasApi) {
    return (entregasApi || []).map((entrega) => ({
      ...entrega,
      situacao: formatarStatusParaTela(entrega.situacao),
      statusPedido: formatarStatusParaTela(entrega.statusPedido)
    }));
  }

  async function carregarEstado() {
    const sessao = carregarSessaoLocal();
    const [clientes, produtos, pedidos, entregas] = await Promise.all([
      requisicao('GET', '/api/clientes'),
      requisicao('GET', '/api/produtos'),
      requisicao('GET', '/api/pedidos'),
      requisicao('GET', '/api/entregas')
    ]);

    return {
      sessao,
      clientes: clientes || [],
      produtos: mapearProdutosTela(produtos || []),
      pedidos: mapearPedidosTela(pedidos || []),
      entregas: mapearEntregasTela(entregas || [])
    };
  }

  async function salvarEstado(estado) {
    if (estado && estado.sessao) {
      salvarSessaoLocal(estado.sessao);
    }
    return carregarEstado();
  }

  function porId(lista) {
    const mapa = new Map();
    (lista || []).forEach((item) => mapa.set(Number(item.id), item));
    return mapa;
  }

  function limparTelefone(telefone) {
    return String(telefone || '').replace(/\D/g, '');
  }

  function normalizarCategoria(categoria) {
    return normalizarTexto(categoria);
  }

  function normalizarStatus(status) {
    return normalizarTexto(status || 'ABERTO');
  }

  function normalizarSituacao(situacao) {
    return normalizarTexto(situacao || 'PENDENTE');
  }

  function sincronizarSessao(novoEstado) {
    if (novoEstado && novoEstado.sessao) {
      salvarSessaoLocal(novoEstado.sessao);
    }
  }

  async function sincronizarClientes(estadoAtual, novoEstado) {
    const antigos = porId(estadoAtual.clientes);
    const novos = porId(novoEstado.clientes);

    for (const [id, clienteNovo] of novos.entries()) {
      const antigo = antigos.get(id);
      const corpo = {
        nome: clienteNovo.nome,
        telefone: limparTelefone(clienteNovo.telefone),
        endereco: clienteNovo.endereco
      };

      if (!antigo) {
        await requisicao('POST', '/api/clientes', corpo);
      } else if (
        antigo.nome !== clienteNovo.nome ||
        limparTelefone(antigo.telefone) !== limparTelefone(clienteNovo.telefone) ||
        antigo.endereco !== clienteNovo.endereco
      ) {
        await requisicao('PUT', `/api/clientes/${id}`, corpo);
      }
    }

    for (const [id] of antigos.entries()) {
      if (!novos.has(id)) {
        await requisicao('DELETE', `/api/clientes/${id}`);
      }
    }
  }

  async function sincronizarProdutos(estadoAtual, novoEstado) {
    const antigos = porId(estadoAtual.produtos);
    const novos = porId(novoEstado.produtos);

    for (const [id, produtoNovo] of novos.entries()) {
      const antigo = antigos.get(id);
      const corpo = {
        nome: produtoNovo.nome,
        preco: Number(produtoNovo.preco),
        categoria: normalizarCategoria(produtoNovo.categoria)
      };

      if (!antigo) {
        await requisicao('POST', '/api/produtos', corpo);
      } else if (
        antigo.nome !== produtoNovo.nome ||
        Number(antigo.preco) !== Number(produtoNovo.preco) ||
        normalizarCategoria(antigo.categoria) !== normalizarCategoria(produtoNovo.categoria)
      ) {
        await requisicao('PUT', `/api/produtos/${id}`, corpo);
      }
    }

    for (const [id] of antigos.entries()) {
      if (!novos.has(id)) {
        await requisicao('DELETE', `/api/produtos/${id}`);
      }
    }
  }

  async function sincronizarPedidos(estadoAtual, novoEstado) {
    const antigos = porId(estadoAtual.pedidos);
    const novos = porId(novoEstado.pedidos);

    for (const [id, pedidoNovo] of novos.entries()) {
      const antigo = antigos.get(id);

      if (!antigo) {
        const entregasNovas = (novoEstado.entregas || []).filter((entregaNova) =>
          !(estadoAtual.entregas || []).some((entregaAntiga) => Number(entregaAntiga.id) === Number(entregaNova.id))
        );
        const gerarEntrega = entregasNovas.some(
          (entrega) => Number(entrega.pedidoId) === Number(pedidoNovo.id) || entrega.numeroPedido === pedidoNovo.numero
        );

        await requisicao('POST', '/api/pedidos', {
          clienteId: Number(pedidoNovo.clienteId),
          itens: (pedidoNovo.itens || []).map((item) => ({
            produtoId: Number(item.produtoId),
            quantidade: Number(item.quantidade)
          })),
          status: normalizarStatus(pedidoNovo.status),
          gerarEntrega
        });
      } else if (normalizarStatus(antigo.status) !== normalizarStatus(pedidoNovo.status)) {
        await requisicao('PATCH', `/api/pedidos/${id}/status`, {
          status: normalizarStatus(pedidoNovo.status)
        });
      }
    }

    for (const [id] of antigos.entries()) {
      if (!novos.has(id)) {
        await requisicao('DELETE', `/api/pedidos/${id}`);
      }
    }
  }

  async function sincronizarEntregas(estadoAtual, novoEstado) {
    const antigos = porId(estadoAtual.entregas);
    const novos = porId(novoEstado.entregas);

    for (const [id, entregaNova] of novos.entries()) {
      const antiga = antigos.get(id);
      if (!antiga) {
        continue;
      }

      if (antiga.endereco !== entregaNova.endereco || normalizarSituacao(antiga.situacao) !== normalizarSituacao(entregaNova.situacao)) {
        await requisicao('PUT', `/api/entregas/${id}`, {
          endereco: entregaNova.endereco,
          situacao: normalizarSituacao(entregaNova.situacao)
        });
      }
    }
  }

  async function atualizarEstado(montador) {
    const estadoAtual = await carregarEstado();
    const candidato = clonar(estadoAtual);
    const estadoMontado = montador(candidato) || candidato;
    const novoEstado = await Promise.resolve(estadoMontado);

    sincronizarSessao(novoEstado);
    await sincronizarClientes(estadoAtual, novoEstado);
    await sincronizarProdutos(estadoAtual, novoEstado);
    await sincronizarPedidos(estadoAtual, novoEstado);
    await sincronizarEntregas(estadoAtual, novoEstado);

    return carregarEstado();
  }

  function proximoId(lista) {
    return (lista.reduce((maior, item) => Math.max(maior, Number(item.id || 0)), 0) || 0) + 1;
  }

  function proximoNumeroPedido(estado) {
    const maior = (estado.pedidos || []).reduce((ac, pedido) => {
      const valor = Number(String(pedido.numero || '').replace(/\D/g, ''));
      return Math.max(ac, Number.isFinite(valor) ? valor : 0);
    }, 0);
    return `#${String(maior + 1).padStart(4, '0')}`;
  }

  function proximoCodigoEntrega(estado) {
    const maior = (estado.entregas || []).reduce((ac, entrega) => {
      const valor = Number(String(entrega.codigo || '').replace(/\D/g, ''));
      return Math.max(ac, Number.isFinite(valor) ? valor : 0);
    }, 0);
    return `E-${String(maior + 1).padStart(2, '0')}`;
  }

  window.Armazenamento = {
    CHAVE_ESTADO: CHAVE_SESSAO,
    carregarEstado,
    salvarEstado,
    atualizarEstado,
    proximoId,
    proximoNumeroPedido,
    proximoCodigoEntrega
  };
})();
