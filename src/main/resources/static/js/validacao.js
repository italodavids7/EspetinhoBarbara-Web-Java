(function () {
  const regexTelefone = /^(?:\d{10}|\d{11})$/;

  function limparApenasNumeros(valor) {
    return String(valor || '').replace(/\D/g, '');
  }

  function validarCampoObrigatorio(valor) {
    return String(valor || '').trim().length > 0;
  }

  function validarTelefoneComDDD(telefone) {
    return regexTelefone.test(limparApenasNumeros(telefone));
  }

  function formatarTelefone(telefone) {
    const numeros = limparApenasNumeros(telefone);
    if (numeros.length === 11) {
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
    }
    if (numeros.length === 10) {
      return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
    }
    return telefone || '';
  }

  function formatarMoedaBR(valor) {
    const numero = Number(valor || 0);
    return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function converterTextoParaDecimal(valorTexto) {
    if (typeof valorTexto === 'number') {
      return Number.isFinite(valorTexto) ? valorTexto : NaN;
    }
    const valorNormalizado = String(valorTexto || '')
      .trim()
      .replace(/\./g, '')
      .replace(',', '.');
    return Number(valorNormalizado);
  }

  function validarPrecoPositivo(valorTexto) {
    const valor = converterTextoParaDecimal(valorTexto);
    return Number.isFinite(valor) && valor > 0;
  }

  function formatarDataHoraBR(iso) {
    const data = iso ? new Date(iso) : new Date();
    return {
      data: data.toLocaleDateString('pt-BR'),
      hora: data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
  }

  function normalizarTexto(valor) {
    return String(valor || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  window.Validacao = {
    limparApenasNumeros,
    validarCampoObrigatorio,
    validarTelefoneComDDD,
    formatarTelefone,
    formatarMoedaBR,
    converterTextoParaDecimal,
    validarPrecoPositivo,
    formatarDataHoraBR,
    normalizarTexto
  };
})();
