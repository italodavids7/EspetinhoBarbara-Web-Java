package br.com.espetinhobarbara.controlador;

import br.com.espetinhobarbara.config.MapeadorDTO;
import br.com.espetinhobarbara.dto.PedidoCriacaoRequisicaoDTO;
import br.com.espetinhobarbara.dto.PedidoRespostaDTO;
import br.com.espetinhobarbara.dto.PedidoStatusRequisicaoDTO;
import br.com.espetinhobarbara.modelo.Pedido;
import br.com.espetinhobarbara.servico.PedidoServico;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoControlador {

    private final PedidoServico pedidoServico;
    private final MapeadorDTO mapeadorDTO;

    public PedidoControlador(PedidoServico pedidoServico, MapeadorDTO mapeadorDTO) {
        this.pedidoServico = pedidoServico;
        this.mapeadorDTO = mapeadorDTO;
    }

    @GetMapping
    public List<PedidoRespostaDTO> listar() {
        return pedidoServico.listar().stream().map(mapeadorDTO::paraPedidoDTO).toList();
    }

    @GetMapping("/{id}")
    public PedidoRespostaDTO buscar(@PathVariable Long id) {
        return mapeadorDTO.paraPedidoDTO(pedidoServico.buscarPorId(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoRespostaDTO criar(@Valid @RequestBody PedidoCriacaoRequisicaoDTO dto) {
        Pedido pedido = pedidoServico.criar(dto);
        return mapeadorDTO.paraPedidoDTO(pedido);
    }

    @PatchMapping("/{id}/status")
    public PedidoRespostaDTO atualizarStatus(@PathVariable Long id, @Valid @RequestBody PedidoStatusRequisicaoDTO dto) {
        return mapeadorDTO.paraPedidoDTO(pedidoServico.atualizarStatus(id, dto.status()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        pedidoServico.excluir(id);
    }
}
