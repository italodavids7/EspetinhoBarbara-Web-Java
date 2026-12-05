package br.com.espetinhobarbara.controlador;

import br.com.espetinhobarbara.config.MapeadorDTO;
import br.com.espetinhobarbara.dto.EntregaAtualizacaoRequisicaoDTO;
import br.com.espetinhobarbara.dto.EntregaRespostaDTO;
import br.com.espetinhobarbara.servico.EntregaServico;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/entregas")
public class EntregaControlador {

    private final EntregaServico entregaServico;
    private final MapeadorDTO mapeadorDTO;

    public EntregaControlador(EntregaServico entregaServico, MapeadorDTO mapeadorDTO) {
        this.entregaServico = entregaServico;
        this.mapeadorDTO = mapeadorDTO;
    }

    @GetMapping
    public List<EntregaRespostaDTO> listar() {
        return entregaServico.listar().stream().map(mapeadorDTO::paraEntregaDTO).toList();
    }

    @PutMapping("/{id}")
    public EntregaRespostaDTO atualizar(@PathVariable Long id, @Valid @RequestBody EntregaAtualizacaoRequisicaoDTO dto) {
        return mapeadorDTO.paraEntregaDTO(entregaServico.atualizar(id, dto.endereco(), dto.situacao()));
    }
}
