package br.com.espetinhobarbara.integracao;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegracaoTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void deveAutenticarComCredenciaisValidas() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("login", "admin", "senha", "admin123"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.login").value("admin"));
    }

    @Test
    void deveFalharAutenticacaoComCredenciaisInvalidas() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("login", "admin", "senha", "senha-errada"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void deveCriarClienteComSucesso() throws Exception {
        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "nome", "Cliente API",
                                "telefone", "11988887777",
                                "endereco", "Rua API, 123"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Cliente API"));
    }

    @Test
    void deveRetornarErroAoCriarClienteSemNome() throws Exception {
        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "nome", "",
                                "telefone", "11988887777",
                                "endereco", "Rua API, 123"
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deveCriarPedidoComDescontoNoLimite() throws Exception {
        String resposta = mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "clienteId", 1,
                                "itens", new Object[]{Map.of("produtoId", 1, "quantidade", 8)},
                                "status", "FINALIZADO",
                                "gerarEntrega", true
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.subtotal").value(100.00))
                .andExpect(jsonPath("$.desconto").value(5.00))
                .andExpect(jsonPath("$.total").value(95.00))
                .andReturn().getResponse().getContentAsString();
    }

    @Test
    void deveCriarPedidoSemDescontoAbaixoDoLimite() throws Exception {
        mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "clienteId", 1,
                                "itens", new Object[]{Map.of("produtoId", 2, "quantidade", 9)},
                                "status", "ABERTO",
                                "gerarEntrega", false
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.subtotal").value(90.00))
                .andExpect(jsonPath("$.desconto").value(0.00))
                .andExpect(jsonPath("$.total").value(90.00));
    }

    @Test
    void deveBloquearExclusaoDeClienteComPedido() throws Exception {
        mockMvc.perform(delete("/api/clientes/1"))
                .andExpect(status().isConflict());
    }

    @Test
    void deveAtualizarSituacaoEntrega() throws Exception {
        mockMvc.perform(put("/api/entregas/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "endereco", "Rua das Acácias, 120 - Centro",
                                "situacao", "Em rota"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.situacao").value("EM ROTA"));
    }
}
