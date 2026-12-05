package br.com.espetinhobarbara.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequisicaoDTO(
        @NotBlank(message = "Informe o usuário.") String login,
        @NotBlank(message = "Informe a senha.") String senha
) {
}
