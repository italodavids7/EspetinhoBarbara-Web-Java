package br.com.espetinhobarbara.controlador;

import br.com.espetinhobarbara.config.MapeadorDTO;
import br.com.espetinhobarbara.dto.ProdutoRequisicaoDTO;
import br.com.espetinhobarbara.dto.ProdutoRespostaDTO;
import br.com.espetinhobarbara.modelo.Produto;
import br.com.espetinhobarbara.servico.ProdutoServico;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoControlador {

    private final ProdutoServico produtoServico;
    private final MapeadorDTO mapeadorDTO;

    public ProdutoControlador(ProdutoServico produtoServico, MapeadorDTO mapeadorDTO) {
        this.produtoServico = produtoServico;
        this.mapeadorDTO = mapeadorDTO;
    }

    @GetMapping
    public List<ProdutoRespostaDTO> listar(@RequestParam(required = false) String categoria) {
        return produtoServico.listar(categoria).stream().map(mapeadorDTO::paraProdutoDTO).toList();
    }

    @GetMapping("/{id}")
    public ProdutoRespostaDTO buscar(@PathVariable Long id) {
        return mapeadorDTO.paraProdutoDTO(produtoServico.buscarPorId(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProdutoRespostaDTO criar(@Valid @RequestBody ProdutoRequisicaoDTO dto) {
        Produto produto = produtoServico.criar(dto);
        return mapeadorDTO.paraProdutoDTO(produto);
    }

    @PutMapping("/{id}")
    public ProdutoRespostaDTO atualizar(@PathVariable Long id, @Valid @RequestBody ProdutoRequisicaoDTO dto) {
        return mapeadorDTO.paraProdutoDTO(produtoServico.atualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        produtoServico.excluir(id);
    }
}
