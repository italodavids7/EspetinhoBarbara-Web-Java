package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.modelo.ItemPedido;
import br.com.espetinhobarbara.modelo.Pedido;
import br.com.espetinhobarbara.servico.desconto.EstrategiaDesconto;
import br.com.espetinhobarbara.servico.desconto.SemDesconto;
import java.math.BigDecimal;
import org.springframework.stereotype.Component;

@Component
public class CalculadoraPedido {

    public BigDecimal calcularSubtotal(Pedido pedido) {
        validarPedido(pedido);
        return pedido.getItens().stream()
                .map(ItemPedido::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal calcularDesconto(Pedido pedido, EstrategiaDesconto estrategiaDesconto) {
        BigDecimal subtotal = calcularSubtotal(pedido);
        BigDecimal totalComDesconto = aplicarDesconto(subtotal, estrategiaDesconto);
        return subtotal.subtract(totalComDesconto);
    }

    public BigDecimal calcularTotal(Pedido pedido, EstrategiaDesconto estrategiaDesconto) {
        BigDecimal subtotal = calcularSubtotal(pedido);
        return aplicarDesconto(subtotal, estrategiaDesconto);
    }

    public BigDecimal aplicarDesconto(BigDecimal subtotal, EstrategiaDesconto estrategiaDesconto) {
        if (subtotal == null) {
            throw new IllegalArgumentException("Subtotal não pode ser nulo.");
        }
        EstrategiaDesconto estrategia = estrategiaDesconto == null ? new SemDesconto() : estrategiaDesconto;
        return estrategia.aplicar(subtotal);
    }

    private void validarPedido(Pedido pedido) {
        if (pedido == null) {
            throw new IllegalArgumentException("Pedido não pode ser nulo.");
        }
    }
}
