document.addEventListener('DOMContentLoaded', async () => {
  const campoUsuario = document.getElementById('usuario');
  const campoSenha = document.getElementById('senha');
  const campoLembrar = document.getElementById('lembrar-usuario');
  const botaoMostrarSenha = document.getElementById('mostrar-senha');
  const formulario = document.getElementById('form-login');
  const alertaGeral = document.getElementById('alerta-login');
  const erroUsuario = document.getElementById('erro-usuario');
  const erroSenha = document.getElementById('erro-senha');
  const botaoLimpar = document.getElementById('limpar-login');

  let estado;
  try {
    estado = await Armazenamento.carregarEstado();
  } catch (erro) {
    console.error(erro);
    alertaGeral.classList.remove('oculto');
    alertaGeral.textContent = erro.message || 'Não foi possível carregar os dados iniciais.';
    return;
  }

  if (estado.sessao && estado.sessao.usuarioLogado) {
    window.location.href = 'menu.html';
    return;
  }

  if (estado.sessao?.lembrarUsuario && estado.sessao?.usuarioLembrado) {
    campoUsuario.value = estado.sessao.usuarioLembrado;
    campoLembrar.checked = true;
  }

  function limparErros() {
    alertaGeral.classList.add('oculto');
    erroUsuario.classList.add('oculto');
    erroSenha.classList.add('oculto');
    campoUsuario.classList.remove('input-erro');
    campoSenha.classList.remove('input-erro');
  }

  botaoMostrarSenha.addEventListener('click', () => {
    const mostrar = campoSenha.type === 'password';
    campoSenha.type = mostrar ? 'text' : 'password';
    botaoMostrarSenha.textContent = mostrar ? 'Ocultar' : 'Mostrar';
  });

  botaoLimpar.addEventListener('click', () => {
    formulario.reset();
    limparErros();
  });

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    limparErros();

    const usuario = campoUsuario.value.trim();
    const senha = campoSenha.value.trim();

    let valido = true;
    if (!Validacao.validarCampoObrigatorio(usuario)) {
      erroUsuario.classList.remove('oculto');
      campoUsuario.classList.add('input-erro');
      valido = false;
    }
    if (!Validacao.validarCampoObrigatorio(senha)) {
      erroSenha.classList.remove('oculto');
      campoSenha.classList.add('input-erro');
      valido = false;
    }
    if (!valido) {
      return;
    }

    try {
      const resposta = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ login: usuario, senha })
      });

      if (!resposta.ok) {
        throw new Error('Usuário ou senha inválidos.');
      }

      await Armazenamento.atualizarEstado((estadoAtual) => {
        estadoAtual.sessao = estadoAtual.sessao || {};
        estadoAtual.sessao.usuarioLogado = usuario;
        estadoAtual.sessao.lembrarUsuario = !!campoLembrar.checked;
        estadoAtual.sessao.usuarioLembrado = campoLembrar.checked ? usuario : '';
        return estadoAtual;
      });

      window.location.href = 'menu.html';
      return;
    } catch (erro) {
      console.error(erro);
      alertaGeral.textContent = erro.message || 'Falha na autenticação.';
    }

    alertaGeral.classList.remove('oculto');
  });
});
