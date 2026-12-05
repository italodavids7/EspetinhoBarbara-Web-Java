package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.excecao.NaoAutorizadoException;
import br.com.espetinhobarbara.modelo.Usuario;
import br.com.espetinhobarbara.repositorio.UsuarioRepositorio;
import org.springframework.stereotype.Service;

@Service
public class AutenticacaoServico {

    private final UsuarioRepositorio usuarioRepositorio;

    public AutenticacaoServico(UsuarioRepositorio usuarioRepositorio) {
        this.usuarioRepositorio = usuarioRepositorio;
    }

    public Usuario autenticar(String login, String senha) {
        Usuario usuario = usuarioRepositorio.findByLoginIgnoreCase(login)
                .orElseThrow(() -> new NaoAutorizadoException("Usuário ou senha inválidos."));

        if (!usuario.getSenha().equals(senha)) {
            throw new NaoAutorizadoException("Usuário ou senha inválidos.");
        }
        return usuario;
    }
}
