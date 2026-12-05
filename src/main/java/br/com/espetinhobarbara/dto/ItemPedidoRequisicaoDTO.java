package br.com.espetinhobarbara.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ItemPedidoRequisicaoDTO(
        @NotNull(message = "Selecione um produto.") Long produtoId,
        @NotNull(message = "Quantidade deve ser inteira e maior que zero.") @Min(value = 1, message = "Quantidade deve ser inteira e maior que zero.") Integer quantidade
) {
}
