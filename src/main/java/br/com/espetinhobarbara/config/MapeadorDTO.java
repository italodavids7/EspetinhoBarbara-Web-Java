package br.com.espetinhobarbara.config;

import br.com.espetinhobarbara.dto.*;
import br.com.espetinhobarbara.modelo.*;
import br.com.espetinhobarbara.servico.EntregaServico;
import br.com.espetinhobarbara.servico.PedidoServico;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class MapeadorDTO {

    private final PedidoServico pedidoServico;
    private final EntregaServico entregaServico;

    public MapeadorDTO(PedidoServico pedidoServico, EntregaServico entregaServico) {
        this.pedidoServico = pedidoServico;
        this.entregaServico = entregaServico;
    }

    public ClienteRespostaDTO paraClienteDTO(Cliente cliente) {
        return new ClienteRespostaDTO(cliente.getId(), cliente.getNome(), cliente.getTelefone(), cliente.getEndereco());
    }

    public ProdutoRespostaDTO paraProdutoDTO(Produto produto) {
        return new ProdutoRespostaDTO(produto.getId(), produto.getNome(), produto.getPreco(), produto.getCategoria().name());
    }

    public PedidoRespostaDTO paraPedidoDTO(Pedido pedido) {
        return new PedidoRespostaDTO(
                pedido.getId(),
                pedidoServico.numeroFormatado(pedido),
                pedido.getCliente().getId(),
                pedido.getCliente().getNome(),
                pedido.getCliente().getTelefone(),
                pedido.getCliente().getEndereco(),
                pedido.getStatus().name().replace('_', ' '),
                pedido.getItens().stream().map(this::paraItemPedidoDTO).collect(Collectors.toList()),
                pedido.getSubtotal(),
                pedido.getDesconto(),
                pedido.getTotal(),
                pedido.getDataHora()
        );
    }

    public ItemPedidoRespostaDTO paraItemPedidoDTO(ItemPedido item) {
        return new ItemPedidoRespostaDTO(
                item.getProduto().getId(),
                item.getProduto().getNome(),
                item.getProduto().getCategoria().name(),
                item.getPrecoUnitario(),
                item.getQuantidade(),
                item.getSubtotal()
        );
    }

    public EntregaRespostaDTO paraEntregaDTO(Entrega entrega) {
        String itensResumo = entrega.getPedido().getItens().stream()
                .map(item -> item.getQuantidade() + "x " + item.getProduto().getNome())
                .collect(Collectors.joining(" · "));
        return new EntregaRespostaDTO(
                entrega.getId(),
                entregaServico.codigoEntrega(entrega),
                entrega.getPedido().getId(),
                pedidoServico.numeroFormatado(entrega.getPedido()),
                entrega.getPedido().getCliente().getId(),
                entrega.getPedido().getCliente().getNome(),
                entrega.getPedido().getCliente().getTelefone(),
                entrega.getEndereco(),
                entrega.getPedido().getTotal(),
                entrega.getSituacao().name().replace('_', ' '),
                entrega.getPedido().getStatus().name().replace('_', ' '),
                itensResumo,
                entrega.getDataHora()
        );
    }
}
