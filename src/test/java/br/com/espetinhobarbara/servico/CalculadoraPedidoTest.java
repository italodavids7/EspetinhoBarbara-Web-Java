package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.modelo.*;
import br.com.espetinhobarbara.servico.desconto.DescontoValorAlto;
import br.com.espetinhobarbara.servico.desconto.SemDesconto;
import java.math.BigDecimal;
import java.math.RoundingMode;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CalculadoraPedidoTest {

    private final CalculadoraPedido calculadora = new CalculadoraPedido();

    @Test
    void deveCalcularSubtotalComMultiplosItensEQuantidades() {
        Pedido pedido = criarPedidoBase();

        Produto carne = new Produto("Espetinho de Carne", new BigDecimal("12.50"), CategoriaProduto.ESPETINHO);
        Produto refrigerante = new Produto("Refrigerante", new BigDecimal("6.00"), CategoriaProduto.BEBIDA);

        pedido.adicionarItem(new ItemPedido(carne, 3, carne.getPreco(), new BigDecimal("37.50")));
        pedido.adicionarItem(new ItemPedido(refrigerante, 2, refrigerante.getPreco(), new BigDecimal("12.00")));

        BigDecimal subtotal = calculadora.calcularSubtotal(pedido);

        assertEquals(0, new BigDecimal("49.50").compareTo(subtotal));
    }

    @Test
    void deveAplicarRegraDeDescontoQuandoAtingeOLimiteExato() {
        Pedido pedidoNoLimite = criarPedidoBase();
        Produto produtoLimite = new Produto("Combo", new BigDecimal("50.00"), CategoriaProduto.ESPETINHO);
        pedidoNoLimite.adicionarItem(new ItemPedido(produtoLimite, 2, produtoLimite.getPreco(), new BigDecimal("100.00")));

        BigDecimal totalComDesconto = calculadora.calcularTotal(pedidoNoLimite, new DescontoValorAlto()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal desconto = calculadora.calcularDesconto(pedidoNoLimite, new DescontoValorAlto()).setScale(2, RoundingMode.HALF_UP);

        assertEquals(0, new BigDecimal("95.00").compareTo(totalComDesconto));
        assertEquals(0, new BigDecimal("5.00").compareTo(desconto));
    }

    @Test
    void naoDeveAplicarDescontoQuandoSubtotalFicaAbaixoDoLimite() {
        Pedido pedidoAbaixoLimite = criarPedidoBase();
        Produto produto = new Produto("Kit", new BigDecimal("49.99"), CategoriaProduto.ESPETINHO);
        pedidoAbaixoLimite.adicionarItem(new ItemPedido(produto, 2, produto.getPreco(), new BigDecimal("99.98")));

        BigDecimal totalSemDesconto = calculadora.calcularTotal(pedidoAbaixoLimite, new DescontoValorAlto()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal desconto = calculadora.calcularDesconto(pedidoAbaixoLimite, new DescontoValorAlto()).setScale(2, RoundingMode.HALF_UP);

        assertEquals(0, new BigDecimal("99.98").compareTo(totalSemDesconto));
        assertEquals(0, new BigDecimal("0.00").compareTo(desconto));
    }

    @Test
    void deveCalcularTotalSemDescontoQuandoEstrategiaNaoInformada() {
        Pedido pedido = criarPedidoBase();
        Produto frango = new Produto("Espetinho Frango", new BigDecimal("10.00"), CategoriaProduto.ESPETINHO);
        Produto suco = new Produto("Suco", new BigDecimal("8.00"), CategoriaProduto.BEBIDA);

        pedido.adicionarItem(new ItemPedido(frango, 2, frango.getPreco(), new BigDecimal("20.00")));
        pedido.adicionarItem(new ItemPedido(suco, 1, suco.getPreco(), new BigDecimal("8.00")));

        BigDecimal total = calculadora.calcularTotal(pedido, null);
        BigDecimal totalSemDesconto = calculadora.calcularTotal(pedido, new SemDesconto());

        assertEquals(0, new BigDecimal("28.00").compareTo(total));
        assertEquals(0, new BigDecimal("28.00").compareTo(totalSemDesconto));
    }

    private Pedido criarPedidoBase() {
        Cliente cliente = new Cliente("Cliente Teste", "11999998888", "Rua de Teste, 123");
        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setStatus(StatusPedido.ABERTO);
        return pedido;
    }
}
