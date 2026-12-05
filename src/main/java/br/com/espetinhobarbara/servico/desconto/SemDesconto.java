package br.com.espetinhobarbara.servico.desconto;

import java.math.BigDecimal;

public class SemDesconto implements EstrategiaDesconto {
    @Override
    public BigDecimal aplicar(BigDecimal subtotal) {
        return subtotal;
    }
}
