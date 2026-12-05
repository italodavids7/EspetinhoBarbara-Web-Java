package br.com.espetinhobarbara.controlador;

import br.com.espetinhobarbara.config.MapeadorDTO;
import br.com.espetinhobarbara.dto.ClienteRequisicaoDTO;
import br.com.espetinhobarbara.dto.ClienteRespostaDTO;
import br.com.espetinhobarbara.modelo.Cliente;
import br.com.espetinhobarbara.servico.ClienteServico;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clientes")
public class ClienteControlador {

    private final ClienteServico clienteServico;
    private final MapeadorDTO mapeadorDTO;

    public ClienteControlador(ClienteServico clienteServico, MapeadorDTO mapeadorDTO) {
        this.clienteServico = clienteServico;
        this.mapeadorDTO = mapeadorDTO;
    }

    @GetMapping
    public List<ClienteRespostaDTO> listar(@RequestParam(required = false) String nome) {
        return clienteServico.listar(nome).stream().map(mapeadorDTO::paraClienteDTO).toList();
    }

    @GetMapping("/{id}")
    public ClienteRespostaDTO buscar(@PathVariable Long id) {
        return mapeadorDTO.paraClienteDTO(clienteServico.buscarPorId(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClienteRespostaDTO criar(@Valid @RequestBody ClienteRequisicaoDTO dto) {
        Cliente cliente = clienteServico.criar(dto);
        return mapeadorDTO.paraClienteDTO(cliente);
    }

    @PutMapping("/{id}")
    public ClienteRespostaDTO atualizar(@PathVariable Long id, @Valid @RequestBody ClienteRequisicaoDTO dto) {
        return mapeadorDTO.paraClienteDTO(clienteServico.atualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        clienteServico.excluir(id);
    }
}
