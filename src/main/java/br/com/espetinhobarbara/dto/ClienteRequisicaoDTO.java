package br.com.espetinhobarbara.dto;

import jakarta.validation.constraints.NotBlank;

public record ClienteRequisicaoDTO(
        @NotBlank(message = "O nome do cliente é obrigatório.") String nome,
        @NotBlank(message = "Informe um telefone válido com DDD (somente números, 10 ou 11 dígitos).") String telefone,
        @NotBlank(message = "O endereço é obrigatório para pedidos com entrega.") String endereco
) {
}
