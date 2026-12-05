package br.com.espetinhobarbara.repositorio;

import br.com.espetinhobarbara.modelo.Pedido;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PedidoRepositorio extends JpaRepository<Pedido, Long> {

    boolean existsByClienteId(Long clienteId);

    @Query("select coalesce(sum(p.total), 0) from Pedido p where p.dataHora between :inicio and :fim")
    java.math.BigDecimal somarTotalPorPeriodo(LocalDateTime inicio, LocalDateTime fim);

    @Query("select count(p) from Pedido p where p.dataHora between :inicio and :fim")
    long contarPorPeriodo(LocalDateTime inicio, LocalDateTime fim);

    @Query("select count(p) from Pedido p where p.dataHora between :inicio and :fim and p.desconto > 0")
    long contarComDescontoPorPeriodo(LocalDateTime inicio, LocalDateTime fim);

    List<Pedido> findAllByOrderByDataHoraDesc();
}
