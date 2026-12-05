package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.dto.ItemPedidoRequisicaoDTO;
import br.com.espetinhobarbara.dto.PedidoCriacaoRequisicaoDTO;
import br.com.espetinhobarbara.excecao.RecursoNaoEncontradoException;
import br.com.espetinhobarbara.excecao.ValidacaoNegocioException;
import br.com.espetinhobarbara.modelo.*;
import br.com.espetinhobarbara.repositorio.PedidoRepositorio;
import br.com.espetinhobarbara.servico.desconto.DescontoValorAlto;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PedidoServico {

    private final PedidoRepositorio pedidoRepositorio;
    private final ClienteServico clienteServico;
    private final ProdutoServico produtoServico;
    private final EntregaServico entregaServico;
    private final CalculadoraPedido calculadoraPedido;

    public PedidoServico(PedidoRepositorio pedidoRepositorio,
                         ClienteServico clienteServico,
                         ProdutoServico produtoServico,
                         EntregaServico entregaServico,
                         CalculadoraPedido calculadoraPedido) {
        this.pedidoRepositorio = pedidoRepositorio;
        this.clienteServico = clienteServico;
        this.produtoServico = produtoServico;
        this.entregaServico = entregaServico;
        this.calculadoraPedido = calculadoraPedido;
    }

    @Transactional
    public Pedido criar(PedidoCriacaoRequisicaoDTO dto) {
        if (dto.itens() == null || dto.itens().isEmpty()) {
            throw new ValidacaoNegocioException("Adicione pelo menos um item ao pedido.");
        }

        Cliente cliente = clienteServico.buscarPorId(dto.clienteId());
        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setDataHora(LocalDateTime.now());
        pedido.setStatus(resolveStatus(dto.status()));

        List<ItemPedido> itens = new ArrayList<>();
        for (ItemPedidoRequisicaoDTO itemDto : dto.itens()) {
            if (itemDto.quantidade() == null || itemDto.quantidade() <= 0) {
                throw new ValidacaoNegocioException("Quantidade deve ser inteira e maior que zero.");
            }
            Produto produto = produtoServico.buscarPorId(itemDto.produtoId());
            BigDecimal precoUnitario = produto.getPreco().setScale(2, RoundingMode.HALF_UP);
            BigDecimal subtotalItem = precoUnitario.multiply(BigDecimal.valueOf(itemDto.quantidade())).setScale(2, RoundingMode.HALF_UP);
            ItemPedido item = new ItemPedido(produto, itemDto.quantidade(), precoUnitario, subtotalItem);
            item.setPedido(pedido);
            itens.add(item);
        }

        pedido.setItens(itens);
        recalcularTotais(pedido);

        Pedido salvo = pedidoRepositorio.save(pedido);
        if (dto.gerarEntrega() && salvo.getStatus() == StatusPedido.FINALIZADO) {
            entregaServico.criarParaPedidoSeNecessario(salvo);
        }
        return salvo;
    }

    public List<Pedido> listar() {
        return pedidoRepositorio.findAllByOrderByDataHoraDesc();
    }

    public Pedido buscarPorId(Long id) {
        return pedidoRepositorio.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado."));
    }

    @Transactional
    public Pedido atualizarStatus(Long id, String status) {
        Pedido pedido = buscarPorId(id);
        pedido.setStatus(resolveStatus(status));
        Pedido salvo = pedidoRepositorio.save(pedido);
        if (salvo.getStatus() == StatusPedido.FINALIZADO) {
            entregaServico.criarParaPedidoSeNecessario(salvo);
        }
        return salvo;
    }

    public void excluir(Long id) {
        Pedido pedido = buscarPorId(id);
        pedidoRepositorio.delete(pedido);
    }

    public String numeroFormatado(Pedido pedido) {
        return "#" + String.format("%04d", pedido.getId());
    }

    private void recalcularTotais(Pedido pedido) {
        BigDecimal subtotal = calculadoraPedido.calcularSubtotal(pedido).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = calculadoraPedido.calcularTotal(pedido, new DescontoValorAlto()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal desconto = subtotal.subtract(total).setScale(2, RoundingMode.HALF_UP);
        pedido.setSubtotal(subtotal);
        pedido.setTotal(total);
        pedido.setDesconto(desconto);
    }

    private StatusPedido resolveStatus(String status) {
        if (status == null || status.isBlank()) {
            return StatusPedido.ABERTO;
        }
        String normalizado = status.trim().toUpperCase().replace(' ', '_');
        try {
            return StatusPedido.valueOf(normalizado);
        } catch (Exception e) {
            throw new ValidacaoNegocioException("Status do pedido inválido.");
        }
    }
}
