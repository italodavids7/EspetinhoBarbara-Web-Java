package br.com.espetinhobarbara.dto;

import java.math.BigDecimal;

public record ResumoMenuDTO(long pedidosHoje, BigDecimal faturamentoDia, long entregasPendentes, long pedidosComDesconto) {
}
