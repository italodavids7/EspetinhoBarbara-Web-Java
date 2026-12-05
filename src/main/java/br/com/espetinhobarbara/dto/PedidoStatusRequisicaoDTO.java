package br.com.espetinhobarbara.dto;

import jakarta.validation.constraints.NotBlank;

public record PedidoStatusRequisicaoDTO(@NotBlank(message = "Informe o novo status do pedido.") String status) {
}
