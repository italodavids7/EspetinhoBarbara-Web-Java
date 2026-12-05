package br.com.espetinhobarbara.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ProdutoRequisicaoDTO(
        @NotBlank(message = "O nome do produto é obrigatório.") String nome,
        @NotNull(message = "Informe um preço maior que zero.") BigDecimal preco,
        @NotBlank(message = "Selecione uma categoria.") String categoria
) {
}
