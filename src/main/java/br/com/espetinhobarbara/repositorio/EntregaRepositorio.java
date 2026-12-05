package br.com.espetinhobarbara.repositorio;

import br.com.espetinhobarbara.modelo.Entrega;
import br.com.espetinhobarbara.modelo.SituacaoEntrega;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EntregaRepositorio extends JpaRepository<Entrega, Long> {
    Optional<Entrega> findByPedidoId(Long pedidoId);
    List<Entrega> findAllByOrderByDataHoraDesc();
    long countBySituacaoIn(List<SituacaoEntrega> situacoes);
}
