package br.com.espetinhobarbara.dto;

import java.math.BigDecimal;

public record ProdutoRespostaDTO(Long id, String nome, BigDecimal preco, String categoria) {
}
