package br.com.espetinhobarbara.servico.desconto;

import java.math.BigDecimal;

public interface EstrategiaDesconto {
    BigDecimal aplicar(BigDecimal subtotal);
}
