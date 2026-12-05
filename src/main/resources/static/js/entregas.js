(function () {
  let entregaSelecionadaId = null;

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

  function atualizarContadores(entregas) {
    document.getElementById('cont-pendente').textContent = entregas.filter((e) => e.situacao === 'Pendente').length;
    document.getElementById('cont-rota').textContent = entregas.filter((e) => e.situacao === 'Em rota').length;
    document.getElementById('cont-entregue').textContent = entregas.filter((e) => e.situacao === 'Entregue').length;
    document.getElementById('cont-cancelada').textContent = entregas.filter((e) => e.situacao === 'Cancelada').length;
  }

  function entregarFiltradas(entregas) {
    const busca = Validacao.normalizarTexto(document.getElementById('busca-entrega').value);
    const situacao = document.getElementById('filtro-situacao').value;
    return entregas.filter((entrega) => {
      const texto = `${entrega.numeroPedido} ${entrega.clienteNome} ${entrega.endereco}`;
      const atendeBusca = !busca || Validacao.normalizarTexto(texto).includes(busca);
      const atendeSituacao = situacao === 'Todas' || entrega.situacao === situacao;
      return atendeBusca && atendeSituacao;
    });
  }

  async function renderizarTabela() {
    const estado = await Armazenamento.carregarEstado();
    const entregas = entregarFiltradas(estado.entregas || []);
    atualizarContadores(estado.entregas || []);
    document.getElementById('contador-entregas').textContent = `${entregas.length} entregas`;

    const tbody = document.getElementById('tabela-entregas');
    const vazio = document.getElementById('mensagem-vazia-entregas');
    tbody.innerHTML = '';

    if (!entregas.length) {
      vazio.classList.remove('oculto');
      return;
    }
    vazio.classList.add('oculto');

    entregas.forEach((entrega) => {
      const tr = document.createElement('tr');
      if (entregaSelecionadaId === entrega.id) tr.classList.add('linha-selecionada');
      tr.innerHTML = `
        <td>${entrega.codigo}</td>
        <td>${entrega.numeroPedido}</td>
        <td>${entrega.clienteNome}</td>
        <td>${entrega.endereco}</td>
        <td class="texto-direita">${Validacao.formatarMoedaBR(entrega.total).replace('R$', '').trim()}</td>
        <td><span class="tag-status">${entrega.situacao}</span></td>
      `;
      tr.dataset.id = entrega.id;
      tbody.appendChild(tr);
    });
  }

  async function selecionarEntrega(id) {
    const estado = await Armazenamento.carregarEstado();
    const entrega = (estado.entregas || []).find((item) => item.id === id);
    if (!entrega) return;
    entregaSelecionadaId = id;

    document.getElementById('titulo-detalhe-entrega').textContent = `Detalhes da entrega ${entrega.codigo}`;
    document.getElementById('subtitulo-detalhe-entrega').textContent = `Pedido ${entrega.numeroPedido} selecionado na lista`;
    document.getElementById('detalhe-cliente').textContent = entrega.clienteNome;
    document.getElementById('detalhe-telefone').textContent = Validacao.formatarTelefone(entrega.telefone);
    document.getElementById('detalhe-status-pedido').textContent = entrega.statusPedido;
    document.getElementById('detalhe-total-pedido').textContent = Validacao.formatarMoedaBR(entrega.total);
    document.getElementById('detalhe-itens').textContent = entrega.itensResumo;
    document.getElementById('endereco-entrega').value = entrega.endereco;

    const radios = document.querySelectorAll('input[name="situacao-entrega"]');
    radios.forEach((radio) => {
      radio.checked = radio.value === entrega.situacao;
    });

    document.getElementById('painel-detalhe').classList.remove('oculto');
    await renderizarTabela();
  }

  async function atualizarSituacao() {
    if (!entregaSelecionadaId) {
      window.alert('Selecione uma entrega na lista.');
      return;
    }

    const endereco = document.getElementById('endereco-entrega').value.trim();
    if (!endereco) {
      window.alert('O endereço de entrega é obrigatório.');
      return;
    }

    const radioSelecionado = document.querySelector('input[name="situacao-entrega"]:checked');
    if (!radioSelecionado) {
      window.alert('Selecione a situação da entrega.');
      return;
    }

    const novaSituacao = radioSelecionado.value;
    const estado = await Armazenamento.carregarEstado();
    const entregaAtual = (estado.entregas || []).find((item) => item.id === entregaSelecionadaId);
    if (!entregaAtual) {
      return;
    }

    if (entregaAtual.situacao === 'Entregue' && novaSituacao !== 'Entregue') {
      window.alert('Entregas com situação Entregue não podem ser alteradas.');
      return;
    }

    await Armazenamento.atualizarEstado((estadoAtual) => {
      const entrega = (estadoAtual.entregas || []).find((item) => item.id === entregaSelecionadaId);
      if (entrega) {
        entrega.endereco = endereco;
        entrega.situacao = novaSituacao;
      }
      return estadoAtual;
    });

    window.alert(`Situação da entrega atualizada para ${novaSituacao}.`);
    await renderizarTabela();
    await selecionarEntrega(entregaSelecionadaId);
  }

  function configurarSair() {
    document.getElementById('btn-sair').addEventListener('click', async () => {
      await Armazenamento.atualizarEstado((estado) => {
        estado.sessao.usuarioLogado = null;
        return estado;
      });
      window.location.href = 'index.html';
    });
  }

  function configurarEventos() {
    document.getElementById('btn-filtrar-entregas').addEventListener('click', () => renderizarTabela().catch((e) => window.alert(e.message)));
    document.getElementById('btn-atualizar-lista').addEventListener('click', () => renderizarTabela().catch((e) => window.alert(e.message)));
    document.getElementById('btn-salvar-situacao').addEventListener('click', () => atualizarSituacao().catch((e) => window.alert(e.message || 'Falha ao atualizar entrega.')));
    document.getElementById('btn-fechar-detalhe').addEventListener('click', async () => {
      entregaSelecionadaId = null;
      document.getElementById('painel-detalhe').classList.add('oculto');
      await renderizarTabela();
    });

    document.getElementById('tabela-entregas').addEventListener('click', (evento) => {
      const linha = evento.target.closest('tr[data-id]');
      if (!linha) return;
      selecionarEntrega(Number(linha.dataset.id)).catch((e) => window.alert(e.message));
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const estado = await Armazenamento.carregarEstado();
      if (bloquearSemLogin(estado)) return;
      preencherCabecalho(estado);
      configurarSair();
      configurarEventos();
      await renderizarTabela();
      document.getElementById('painel-detalhe').classList.add('oculto');
    } catch (erro) {
      console.error(erro);
      window.alert(erro.message || 'Não foi possível carregar a tela de entregas.');
    }
  });
})();
