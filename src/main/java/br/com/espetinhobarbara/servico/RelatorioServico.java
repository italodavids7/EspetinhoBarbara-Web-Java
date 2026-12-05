package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.dto.ResumoMenuDTO;
import br.com.espetinhobarbara.modelo.SituacaoEntrega;
import br.com.espetinhobarbara.repositorio.EntregaRepositorio;
import br.com.espetinhobarbara.repositorio.PedidoRepositorio;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class RelatorioServico {

    private final PedidoRepositorio pedidoRepositorio;
    private final EntregaRepositorio entregaRepositorio;

    public RelatorioServico(PedidoRepositorio pedidoRepositorio, EntregaRepositorio entregaRepositorio) {
        this.pedidoRepositorio = pedidoRepositorio;
        this.entregaRepositorio = entregaRepositorio;
    }

    public ResumoMenuDTO resumoMenu() {
        LocalDate hoje = LocalDate.now();
        LocalDateTime inicio = hoje.atStartOfDay();
        LocalDateTime fim = hoje.atTime(23, 59, 59);

        long pedidosHoje = pedidoRepositorio.contarPorPeriodo(inicio, fim);
        BigDecimal faturamento = pedidoRepositorio.somarTotalPorPeriodo(inicio, fim);
        long entregasPendentes = entregaRepositorio.countBySituacaoIn(List.of(SituacaoEntrega.PENDENTE, SituacaoEntrega.EM_ROTA));
        long pedidosComDesconto = pedidoRepositorio.contarComDescontoPorPeriodo(inicio, fim);

        return new ResumoMenuDTO(pedidosHoje, faturamento, entregasPendentes, pedidosComDesconto);
    }
}
