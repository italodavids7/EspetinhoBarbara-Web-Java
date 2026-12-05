package br.com.espetinhobarbara.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record PedidoRespostaDTO(
        Long id,
        String numero,
        Long clienteId,
        String clienteNome,
        String telefone,
        String endereco,
        String status,
        List<ItemPedidoRespostaDTO> itens,
        BigDecimal subtotal,
        BigDecimal desconto,
        BigDecimal total,
        LocalDateTime dataHora
) {
}
