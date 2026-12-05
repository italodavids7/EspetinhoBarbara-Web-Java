package br.com.espetinhobarbara.repositorio;

import br.com.espetinhobarbara.modelo.CategoriaProduto;
import br.com.espetinhobarbara.modelo.Produto;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProdutoRepositorio extends JpaRepository<Produto, Long> {
    boolean existsByNomeIgnoreCase(String nome);
    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
    List<Produto> findByCategoria(CategoriaProduto categoria);
}
