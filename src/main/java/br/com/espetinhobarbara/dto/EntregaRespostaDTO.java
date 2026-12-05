package br.com.espetinhobarbara.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record EntregaRespostaDTO(
        Long id,
        String codigo,
        Long pedidoId,
        String numeroPedido,
        Long clienteId,
        String clienteNome,
        String telefone,
        String endereco,
        BigDecimal total,
        String situacao,
        String statusPedido,
        String itensResumo,
        LocalDateTime dataHora
) {
}
