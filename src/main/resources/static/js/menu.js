(function () {
  function bloquearSemLogin(estado) {
    if (!estado.sessao?.usuarioLogado) {
      window.location.href = 'index.html';
      return true;
    }
    return false;
  }

  function preencherBase(estado) {
    const usuario = estado.sessao?.usuarioLogado || 'admin';
    document.querySelectorAll('[data-usuario-logado]').forEach((el) => { el.textContent = usuario; });
    document.querySelectorAll('[data-data-atual]').forEach((el) => {
      const hoje = new Date();
      el.textContent = hoje.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
    });
  }

  function irPara(botaoId, pagina) {
    const botao = document.getElementById(botaoId);
    if (botao) {
      botao.addEventListener('click', () => { window.location.href = pagina; });
    }
  }

  function renderizarResumo(estado) {
    const pedidos = estado.pedidos || [];
    const entregas = estado.entregas || [];
    const pedidosComDesconto = pedidos.filter((p) => Number(p.desconto || 0) > 0).length;
    const faturamento = pedidos.reduce((soma, p) => soma + Number(p.total || 0), 0);
    const entregasPendentes = entregas.filter((e) => ['Pendente', 'Em rota'].includes(e.situacao)).length;

    document.getElementById('kpi-pedidos').textContent = pedidos.length;
    document.getElementById('kpi-faturamento').textContent = Validacao.formatarMoedaBR(faturamento);
    document.getElementById('kpi-entregas').textContent = entregasPendentes;
    document.getElementById('kpi-desconto').textContent = pedidosComDesconto;

    const corpo = document.getElementById('corpo-ultimos-pedidos');
    const vazio = document.getElementById('vazio-pedidos');
    corpo.innerHTML = '';
    const pedidosOrdenados = [...pedidos].sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora)).slice(0, 5);

    if (!pedidosOrdenados.length) {
      vazio.classList.remove('oculto');
      return;
    }
    vazio.classList.add('oculto');

    pedidosOrdenados.forEach((pedido) => {
      const tr = document.createElement('tr');
      const hora = Validacao.formatarDataHoraBR(pedido.dataHora).hora;
      tr.innerHTML = `
        <td>${pedido.numero}</td>
        <td>${pedido.clienteNome || '-'}</td>
        <td>${(pedido.itens || []).length}</td>
        <td>${Validacao.formatarMoedaBR(pedido.total || 0)}</td>
        <td><span class="tag-status">${pedido.status || 'Aberto'}</span></td>
        <td>${hora}</td>
      `;
      corpo.appendChild(tr);
    });
  }

  function configurarSair() {
    const botao = document.getElementById('btn-sair');
    if (!botao) return;
    botao.addEventListener('click', async () => {
      try {
        await Armazenamento.atualizarEstado((estado) => {
          estado.sessao.usuarioLogado = null;
          return estado;
        });
      } catch (erro) {
        console.error(erro);
      }
      window.location.href = 'index.html';
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const estado = await Armazenamento.carregarEstado();
      if (bloquearSemLogin(estado)) return;
      preencherBase(estado);
      configurarSair();
      irPara('atalho-clientes', 'clientes.html');
      irPara('atalho-produtos', 'produtos.html');
      irPara('atalho-pedidos', 'pedidos.html');
      irPara('atalho-entregas', 'entregas.html');
      renderizarResumo(estado);
    } catch (erro) {
      console.error(erro);
      window.alert(erro.message || 'Não foi possível carregar o menu.');
    }
  });
})();
