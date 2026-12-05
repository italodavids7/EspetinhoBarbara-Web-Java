package br.com.espetinhobarbara.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record PedidoCriacaoRequisicaoDTO(
        @NotNull(message = "Selecione um cliente antes de finalizar.") Long clienteId,
        @NotEmpty(message = "Adicione pelo menos um item ao pedido.") List<@Valid ItemPedidoRequisicaoDTO> itens,
        String status,
        boolean gerarEntrega
) {
}
