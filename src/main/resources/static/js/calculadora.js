(function () {
  const LIMITE_DESCONTO = 100.0;
  const FATOR_DESCONTO = 0.95;

  function arredondar2(valor) {
    return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
  }

  function validarPedido(pedido) {
    if (!pedido || !Array.isArray(pedido.itens)) {
      throw new Error('Pedido não pode ser nulo.');
    }
  }

  function calcularSubtotal(pedido) {
    validarPedido(pedido);
    return arredondar2(
      pedido.itens.reduce((acumulado, item) => acumulado + arredondar2(item.subtotal || 0), 0)
    );
  }

  function estrategiaSemDesconto(subtotal) {
    return subtotal;
  }

  function estrategiaDescontoValorAlto(subtotal) {
    if (subtotal >= LIMITE_DESCONTO) {
      return arredondar2(subtotal * FATOR_DESCONTO);
    }
    return subtotal;
  }

  function aplicarDesconto(subtotal, estrategia) {
    if (subtotal === null || subtotal === undefined || Number.isNaN(Number(subtotal))) {
      throw new Error('Subtotal não pode ser nulo.');
    }
    const estrategiaAplicada = typeof estrategia === 'function' ? estrategia : estrategiaSemDesconto;
    return arredondar2(estrategiaAplicada(Number(subtotal)));
  }

  function calcularDesconto(pedido, estrategia) {
    const subtotal = calcularSubtotal(pedido);
    const totalComDesconto = aplicarDesconto(subtotal, estrategia);
    return arredondar2(subtotal - totalComDesconto);
  }

  function calcularTotal(pedido, estrategia) {
    const subtotal = calcularSubtotal(pedido);
    return aplicarDesconto(subtotal, estrategia);
  }

  window.CalculadoraPedidoWeb = {
    LIMITE_DESCONTO,
    calcularSubtotal,
    calcularDesconto,
    calcularTotal,
    aplicarDesconto,
    estrategiaSemDesconto,
    estrategiaDescontoValorAlto,
    arredondar2
  };
})();
