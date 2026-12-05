package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.excecao.RecursoNaoEncontradoException;
import br.com.espetinhobarbara.excecao.ValidacaoNegocioException;
import br.com.espetinhobarbara.modelo.*;
import br.com.espetinhobarbara.repositorio.EntregaRepositorio;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class EntregaServico {

    private final EntregaRepositorio entregaRepositorio;

    public EntregaServico(EntregaRepositorio entregaRepositorio) {
        this.entregaRepositorio = entregaRepositorio;
    }

    public List<Entrega> listar() {
        return entregaRepositorio.findAllByOrderByDataHoraDesc();
    }

    public Entrega buscarPorId(Long id) {
        return entregaRepositorio.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Entrega não encontrada."));
    }

    public Entrega atualizar(Long id, String endereco, String situacaoTexto) {
        Entrega entrega = buscarPorId(id);
        if (endereco == null || endereco.isBlank()) {
            throw new ValidacaoNegocioException("O endereço de entrega é obrigatório.");
        }
        if (entrega.getSituacao() == SituacaoEntrega.ENTREGUE && !"ENTREGUE".equalsIgnoreCase(situacaoTexto)) {
            throw new ValidacaoNegocioException("Entregas com situação Entregue não podem ser alteradas.");
        }
        entrega.setEndereco(endereco.trim());
        entrega.setSituacao(resolveSituacao(situacaoTexto));
        return entregaRepositorio.save(entrega);
    }

    public void criarParaPedidoSeNecessario(Pedido pedido) {
        entregaRepositorio.findByPedidoId(pedido.getId()).ifPresentOrElse(
                existente -> { },
                () -> {
                    Entrega entrega = new Entrega();
                    entrega.setPedido(pedido);
                    entrega.setEndereco(pedido.getCliente().getEndereco());
                    entrega.setSituacao(SituacaoEntrega.PENDENTE);
                    entrega.setDataHora(LocalDateTime.now());
                    entregaRepositorio.save(entrega);
                }
        );
    }

    public String codigoEntrega(Entrega entrega) {
        return "E-" + String.format("%02d", entrega.getId());
    }

    private SituacaoEntrega resolveSituacao(String situacaoTexto) {
        if (situacaoTexto == null || situacaoTexto.isBlank()) {
            throw new ValidacaoNegocioException("Selecione a situação da entrega.");
        }
        String normalizado = situacaoTexto.trim().toUpperCase().replace(' ', '_');
        try {
            return SituacaoEntrega.valueOf(normalizado);
        } catch (Exception e) {
            throw new ValidacaoNegocioException("Selecione a situação da entrega.");
        }
    }
}
