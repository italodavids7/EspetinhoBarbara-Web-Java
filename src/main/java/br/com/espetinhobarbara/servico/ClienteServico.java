package br.com.espetinhobarbara.servico;

import br.com.espetinhobarbara.dto.ClienteRequisicaoDTO;
import br.com.espetinhobarbara.excecao.ConflitoNegocioException;
import br.com.espetinhobarbara.excecao.RecursoNaoEncontradoException;
import br.com.espetinhobarbara.excecao.ValidacaoNegocioException;
import br.com.espetinhobarbara.modelo.Cliente;
import br.com.espetinhobarbara.repositorio.ClienteRepositorio;
import br.com.espetinhobarbara.repositorio.PedidoRepositorio;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ClienteServico {

    private final ClienteRepositorio clienteRepositorio;
    private final PedidoRepositorio pedidoRepositorio;

    public ClienteServico(ClienteRepositorio clienteRepositorio, PedidoRepositorio pedidoRepositorio) {
        this.clienteRepositorio = clienteRepositorio;
        this.pedidoRepositorio = pedidoRepositorio;
    }

    public Cliente criar(ClienteRequisicaoDTO dto) {
        validarDados(dto.nome(), dto.telefone(), dto.endereco());
        Cliente cliente = new Cliente(dto.nome().trim(), limparTelefone(dto.telefone()), dto.endereco().trim());
        return clienteRepositorio.save(cliente);
    }

    public Cliente atualizar(Long id, ClienteRequisicaoDTO dto) {
        Cliente cliente = buscarPorId(id);
        validarDados(dto.nome(), dto.telefone(), dto.endereco());
        cliente.setNome(dto.nome().trim());
        cliente.setTelefone(limparTelefone(dto.telefone()));
        cliente.setEndereco(dto.endereco().trim());
        return clienteRepositorio.save(cliente);
    }

    public List<Cliente> listar(String nome) {
        if (nome != null && !nome.isBlank()) {
            return clienteRepositorio.findByNomeContainingIgnoreCase(nome.trim());
        }
        return clienteRepositorio.findAll();
    }

    public Cliente buscarPorId(Long id) {
        return clienteRepositorio.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Cliente não encontrado."));
    }

    public void excluir(Long id) {
        Cliente cliente = buscarPorId(id);
        if (pedidoRepositorio.existsByClienteId(cliente.getId())) {
            throw new ConflitoNegocioException("Não é possível excluir: cliente possui pedidos vinculados.");
        }
        clienteRepositorio.delete(cliente);
    }

    private void validarDados(String nome, String telefone, String endereco) {
        if (nome == null || nome.isBlank()) {
            throw new ValidacaoNegocioException("O nome do cliente é obrigatório.");
        }
        if (endereco == null || endereco.isBlank()) {
            throw new ValidacaoNegocioException("O endereço é obrigatório para pedidos com entrega.");
        }
        if (!telefoneValido(telefone)) {
            throw new ValidacaoNegocioException("Informe um telefone válido com DDD (somente números, 10 ou 11 dígitos).");
        }
    }

    private boolean telefoneValido(String telefone) {
        String limpo = limparTelefone(telefone);
        return limpo.matches("\\d{10}|\\d{11}");
    }

    private String limparTelefone(String telefone) {
        return telefone == null ? "" : telefone.replaceAll("\\D", "");
    }
}
