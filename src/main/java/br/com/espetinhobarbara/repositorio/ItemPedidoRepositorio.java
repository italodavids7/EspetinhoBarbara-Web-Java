package br.com.espetinhobarbara.repositorio;

import br.com.espetinhobarbara.modelo.ItemPedido;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ItemPedidoRepositorio extends JpaRepository<ItemPedido, Long> {
    boolean existsByProdutoId(Long produtoId);
}
