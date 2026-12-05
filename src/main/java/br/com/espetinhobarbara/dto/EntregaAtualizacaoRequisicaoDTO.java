package br.com.espetinhobarbara.dto;

import jakarta.validation.constraints.NotBlank;

public record EntregaAtualizacaoRequisicaoDTO(
        @NotBlank(message = "O endereço de entrega é obrigatório.") String endereco,
        @NotBlank(message = "Selecione a situação da entrega.") String situacao
) {
}
