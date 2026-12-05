package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.dto.ProdutoRequisicaoDTO;
import br.com.espetinhobarbara.excecao.ConflitoNegocioException;
import br.com.espetinhobarbara.excecao.RecursoNaoEncontradoException;
import br.com.espetinhobarbara.excecao.ValidacaoNegocioException;
import br.com.espetinhobarbara.modelo.CategoriaProduto;
import br.com.espetinhobarbara.modelo.Produto;
import br.com.espetinhobarbara.repositorio.ItemPedidoRepositorio;
import br.com.espetinhobarbara.repositorio.ProdutoRepositorio;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ProdutoServico {

    private final ProdutoRepositorio produtoRepositorio;
    private final ItemPedidoRepositorio itemPedidoRepositorio;

    public ProdutoServico(ProdutoRepositorio produtoRepositorio, ItemPedidoRepositorio itemPedidoRepositorio) {
        this.produtoRepositorio = produtoRepositorio;
        this.itemPedidoRepositorio = itemPedidoRepositorio;
    }

    public Produto criar(ProdutoRequisicaoDTO dto) {
        validarDados(dto.nome(), dto.preco(), dto.categoria(), null);
        Produto produto = new Produto(dto.nome().trim(), dto.preco(), CategoriaProduto.valueOf(dto.categoria().trim().toUpperCase()));
        return produtoRepositorio.save(produto);
    }

    public Produto atualizar(Long id, ProdutoRequisicaoDTO dto) {
        Produto produto = buscarPorId(id);
        validarDados(dto.nome(), dto.preco(), dto.categoria(), id);
        produto.setNome(dto.nome().trim());
        produto.setPreco(dto.preco());
        produto.setCategoria(CategoriaProduto.valueOf(dto.categoria().trim().toUpperCase()));
        return produtoRepositorio.save(produto);
    }

    public List<Produto> listar(String categoria) {
        if (categoria != null && !categoria.isBlank() && !categoria.equalsIgnoreCase("Todas")) {
            return produtoRepositorio.findByCategoria(CategoriaProduto.valueOf(categoria.trim().toUpperCase()));
        }
        return produtoRepositorio.findAll();
    }

    public Produto buscarPorId(Long id) {
        return produtoRepositorio.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado."));
    }

    public void excluir(Long id) {
        Produto produto = buscarPorId(id);
        if (itemPedidoRepositorio.existsByProdutoId(produto.getId())) {
            throw new ConflitoNegocioException("Produto presente em pedidos não pode ser excluído.");
        }
        produtoRepositorio.delete(produto);
    }

    private void validarDados(String nome, BigDecimal preco, String categoria, Long idAtual) {
        if (nome == null || nome.isBlank()) {
            throw new ValidacaoNegocioException("O nome do produto é obrigatório.");
        }
        if (preco == null || preco.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ValidacaoNegocioException("Informe um preço maior que zero.");
        }
        if (categoria == null || categoria.isBlank()) {
            throw new ValidacaoNegocioException("Selecione uma categoria.");
        }
        try {
            CategoriaProduto.valueOf(categoria.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ValidacaoNegocioException("Selecione uma categoria.");
        }
        boolean existe = idAtual == null
                ? produtoRepositorio.existsByNomeIgnoreCase(nome.trim())
                : produtoRepositorio.existsByNomeIgnoreCaseAndIdNot(nome.trim(), idAtual);
        if (existe) {
            throw new ConflitoNegocioException("Já existe um produto com este nome.");
        }
    }
}
