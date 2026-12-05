package br.com.espetinhobarbara.controlador;

import br.com.espetinhobarbara.dto.ResumoMenuDTO;
import br.com.espetinhobarbara.servico.RelatorioServico;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioControlador {

    private final RelatorioServico relatorioServico;

    public RelatorioControlador(RelatorioServico relatorioServico) {
        this.relatorioServico = relatorioServico;
    }

    @GetMapping("/resumo")
    public ResumoMenuDTO resumo() {
        return relatorioServico.resumoMenu();
    }
}
