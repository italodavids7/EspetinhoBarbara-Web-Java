package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.dto.ClienteRequisicaoDTO;
import br.com.espetinhobarbara.excecao.ValidacaoNegocioException;
import br.com.espetinhobarbara.repositorio.ClienteRepositorio;
import br.com.espetinhobarbara.repositorio.PedidoRepositorio;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ValidacaoClienteServicoTest {

    @Test
    void deveLancarExcecaoQuandoTelefoneForInvalido() {
        ClienteRepositorio clienteRepositorio = Mockito.mock(ClienteRepositorio.class);
        PedidoRepositorio pedidoRepositorio = Mockito.mock(PedidoRepositorio.class);
        ClienteServico clienteServico = new ClienteServico(clienteRepositorio, pedidoRepositorio);

        assertThrows(ValidacaoNegocioException.class,
                () -> clienteServico.criar(new ClienteRequisicaoDTO("Cliente Teste", "123", "Rua A")));
    }
}
