package br.com.espetinhobarbara.servico.desconto;

import java.math.BigDecimal;

public class DescontoValorAlto implements EstrategiaDesconto {

    public static final BigDecimal LIMITE = new BigDecimal("100.00");
    private static final BigDecimal FATOR = new BigDecimal("0.95");

    @Override
    public BigDecimal aplicar(BigDecimal subtotal) {
        if (subtotal.compareTo(LIMITE) >= 0) {
            return subtotal.multiply(FATOR);
        }
        return subtotal;
    }
}
