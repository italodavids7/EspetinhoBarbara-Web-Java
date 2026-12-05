package br.com.espetinhobarbara.controlador;

import br.com.espetinhobarbara.dto.LoginRequisicaoDTO;
import br.com.espetinhobarbara.dto.LoginRespostaDTO;
import br.com.espetinhobarbara.modelo.Usuario;
import br.com.espetinhobarbara.servico.AutenticacaoServico;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthControlador {

    private final AutenticacaoServico autenticacaoServico;

    public AuthControlador(AutenticacaoServico autenticacaoServico) {
        this.autenticacaoServico = autenticacaoServico;
    }

    @PostMapping("/login")
    public LoginRespostaDTO login(@Valid @RequestBody LoginRequisicaoDTO dto) {
        Usuario usuario = autenticacaoServico.autenticar(dto.login(), dto.senha());
        return new LoginRespostaDTO(usuario.getId(), usuario.getLogin(), usuario.getNome());
    }
}
