package br.com.espetinhobarbara.config;

import br.com.espetinhobarbara.modelo.*;
import br.com.espetinhobarbara.repositorio.*;
import br.com.espetinhobarbara.servico.CalculadoraPedido;
import br.com.espetinhobarbara.servico.desconto.DescontoValorAlto;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CargaDadosIniciais {

    @Bean
    CommandLineRunner carregarDados(
            ClienteRepositorio clienteRepositorio,
            ProdutoRepositorio produtoRepositorio,
            PedidoRepositorio pedidoRepositorio,
            EntregaRepositorio entregaRepositorio,
            UsuarioRepositorio usuarioRepositorio,
            CalculadoraPedido calculadoraPedido
    ) {
        return args -> {
            if (usuarioRepositorio.count() == 0) {
                usuarioRepositorio.save(new Usuario("admin", "admin123", "Administrador"));
            }

            if (clienteRepositorio.count() == 0 && produtoRepositorio.count() == 0 && pedidoRepositorio.count() == 0 && entregaRepositorio.count() == 0) {
                Cliente c1 = clienteRepositorio.save(new Cliente("Mariana Souza", "11987654321", "Rua das Acácias, 120 - Centro"));
                clienteRepositorio.save(new Cliente("Carlos Oliveira", "21999887766", "Av. Brasil, 900 - Jardim Bela Vista"));
                clienteRepositorio.save(new Cliente("Fernanda Lima", "31977778888", "Rua do Comércio, 45 - Vila Nova"));

                Produto p1 = produtoRepositorio.save(new Produto("Espetinho de carne", new BigDecimal("12.50"), CategoriaProduto.ESPETINHO));
                Produto p2 = produtoRepositorio.save(new Produto("Espetinho de frango", new BigDecimal("10.00"), CategoriaProduto.ESPETINHO));
                Produto p3 = produtoRepositorio.save(new Produto("Refrigerante lata", new BigDecimal("6.00"), CategoriaProduto.BEBIDA));
                produtoRepositorio.save(new Produto("Farofa", new BigDecimal("4.50"), CategoriaProduto.ACOMPANHAMENTO));

                Pedido pedido = new Pedido();
                pedido.setCliente(c1);
                pedido.setStatus(StatusPedido.FINALIZADO);
                pedido.setDataHora(LocalDateTime.now());

                ItemPedido i1 = new ItemPedido(p1, 4, p1.getPreco(), p1.getPreco().multiply(BigDecimal.valueOf(4)).setScale(2, RoundingMode.HALF_UP));
                i1.setPedido(pedido);
                ItemPedido i2 = new ItemPedido(p3, 2, p3.getPreco(), p3.getPreco().multiply(BigDecimal.valueOf(2)).setScale(2, RoundingMode.HALF_UP));
                i2.setPedido(pedido);

                pedido.setItens(List.of(i1, i2));
                BigDecimal subtotal = calculadoraPedido.calcularSubtotal(pedido).setScale(2, RoundingMode.HALF_UP);
                BigDecimal total = calculadoraPedido.calcularTotal(pedido, new DescontoValorAlto()).setScale(2, RoundingMode.HALF_UP);
                pedido.setSubtotal(subtotal);
                pedido.setTotal(total);
                pedido.setDesconto(subtotal.subtract(total).setScale(2, RoundingMode.HALF_UP));
                Pedido pedidoSalvo = pedidoRepositorio.save(pedido);

                Entrega entrega = new Entrega();
                entrega.setPedido(pedidoSalvo);
                entrega.setEndereco(c1.getEndereco());
                entrega.setSituacao(SituacaoEntrega.PENDENTE);
                entrega.setDataHora(LocalDateTime.now());
                entregaRepositorio.save(entrega);
            }
        };
    }
}
