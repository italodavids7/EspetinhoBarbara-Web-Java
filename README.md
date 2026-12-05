# EspetinhoBarbara Web Java (Etapa 9)

Projeto back-end web em **Spring Boot 3.3.5** e **Java 17**, com integração do front-end da Etapa 8.

## Arquitetura em camadas

Pacote base: `br.com.espetinhobarbara`

- `modelo`: entidades JPA e enums de domínio.
- `repositorio`: interfaces Spring Data JPA.
- `servico`: regras de negócio (clientes, produtos, pedidos, entregas, autenticação e relatórios).
- `servico.desconto`: estratégia de desconto (`DescontoValorAlto` e `SemDesconto`).
- `controlador`: endpoints REST (`/api`).
- `dto`: contratos de entrada e saída da API.
- `excecao`: exceções de negócio e tratador global.
- `config`: mapeamentos DTO e carga inicial de dados.

## Modelo de dados

Entidades:
- `Cliente`: nome, telefone, endereco.
- `Produto`: nome, preco, categoria.
- `Pedido`: cliente, itens, subtotal, desconto, total, status, dataHora.
- `ItemPedido`: produto, quantidade, precoUnitario, subtotal.
- `Entrega`: pedido, endereco, situacao, dataHora.
- `Usuario`: login, senha, nome.

Banco H2 em arquivo:
- URL: `jdbc:h2:file:./dados/espetinhobarbara`
- `spring.jpa.hibernate.ddl-auto=update`
- Console H2: `http://localhost:8080/h2-console`

Carga inicial (quando banco está vazio):
- 3 clientes
- 4 produtos
- 1 pedido
- 1 entrega
- usuário: `admin` / senha: `admin123`

## Regra de desconto

Subtotal do pedido é recalculado no servidor.

- Se `subtotal >= 100.00`: aplica 5% de desconto.
- Caso contrário: desconto zero.

No limite exato de R$ 100,00:
- desconto = R$ 5,00
- total = R$ 95,00

## Endpoints REST (`/api`)

### Autenticação

#### `POST /api/auth/login`
Requisição:
```json
{
  "login": "admin",
  "senha": "admin123"
}
```
Resposta 200:
```json
{
  "id": 1,
  "login": "admin",
  "nome": "Administrador"
}
```

### Clientes

- `GET /api/clientes`
- `GET /api/clientes?nome=mar`
- `GET /api/clientes/{id}`
- `POST /api/clientes`
- `PUT /api/clientes/{id}`
- `DELETE /api/clientes/{id}`

Exemplo `POST /api/clientes`:
```json
{
  "nome": "Cliente API",
  "telefone": "11988887777",
  "endereco": "Rua API, 123"
}
```

### Produtos

- `GET /api/produtos`
- `GET /api/produtos?categoria=ESPETINHO`
- `GET /api/produtos/{id}`
- `POST /api/produtos`
- `PUT /api/produtos/{id}`
- `DELETE /api/produtos/{id}`

Exemplo `POST /api/produtos`:
```json
{
  "nome": "Espetinho de Queijo",
  "preco": 13.50,
  "categoria": "ESPETINHO"
}
```

### Pedidos

- `GET /api/pedidos`
- `GET /api/pedidos/{id}`
- `POST /api/pedidos`
- `PATCH /api/pedidos/{id}/status`
- `DELETE /api/pedidos/{id}`

Exemplo `POST /api/pedidos` com desconto no limite:
```json
{
  "clienteId": 1,
  "itens": [
    { "produtoId": 1, "quantidade": 8 }
  ],
  "status": "FINALIZADO",
  "gerarEntrega": true
}
```

Resposta (trecho):
```json
{
  "subtotal": 100.00,
  "desconto": 5.00,
  "total": 95.00
}
```

### Entregas

- `GET /api/entregas`
- `PUT /api/entregas/{id}`

Exemplo `PUT /api/entregas/1`:
```json
{
  "endereco": "Rua das Acácias, 120 - Centro",
  "situacao": "Em rota"
}
```

### Relatórios

- `GET /api/relatorios/resumo`

Resposta (exemplo):
```json
{
  "pedidosHoje": 9,
  "faturamentoDia": 802.00,
  "entregasPendentes": 5,
  "pedidosComDesconto": 4
}
```

## Tratamento de erros

Respostas JSON padronizadas com mensagens em português e status HTTP:
- `400` (validação)
- `401` (não autorizado)
- `404` (não encontrado)
- `409` (conflito de negócio)

## Front-end integrado

Arquivos da Etapa 8 estão em:
- `src/main/resources/static/`

Telas:
- `index.html`, `menu.html`, `clientes.html`, `produtos.html`, `pedidos.html`, `entregas.html`

A camada `js/armazenamento.js` foi adaptada para consumir a API REST com `fetch`.

## Como executar

### Subir aplicação
```bash
mvn spring-boot:run
```

Acessar:
- `http://localhost:8080/`
- Login: `admin`
- Senha: `admin123`

### Rodar testes
```bash
mvn test
```

## NetBeans

1. Abra o NetBeans.
2. Selecione **File > Open Project**.
3. Escolha a pasta `EspetinhoBarbara-Web-Java`.
4. Aguarde o carregamento do projeto Maven.
5. Execute por **Run Project** ou via terminal com `mvn spring-boot:run`.
