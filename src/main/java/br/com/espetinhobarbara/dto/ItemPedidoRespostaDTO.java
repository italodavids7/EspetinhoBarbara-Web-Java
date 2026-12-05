package br.com.espetinhobarbara.dto;

import java.math.BigDecimal;

public record ItemPedidoRespostaDTO(
        Long produtoId,
        String nomeProduto,
        String categoria,
        BigDecimal precoUnitario,
        Integer quantidade,
        BigDecimal subtotal
) {
}
