# EspetinhoBarbara-Web

Projeto front-end do sistema web **Espetinho Barbara** (Etapa 8 do PI), implementado com HTML, CSS e JavaScript puros, sem dependência de servidor.

## Estrutura de pastas

- `index.html`: tela de login.
- `menu.html`: menu principal com indicadores e últimos pedidos.
- `clientes.html`: cadastro, listagem, busca, edição e exclusão de clientes.
- `produtos.html`: cadastro, listagem, filtro por categoria, edição e exclusão de produtos.
- `pedidos.html`: criação de pedidos com itens, cálculo de subtotal, desconto e total.
- `entregas.html`: acompanhamento das entregas e atualização de situação.
- `css/`
  - `base.css`: reset, variáveis de tema, tipografia e estilos globais de formulário/tabela.
  - `layout.css`: estrutura comum (topo, menu lateral, conteúdo, rodapé, cartões e grids).
  - `paginas.css`: estilos específicos das telas (login, painéis de resumo, estados visuais, mensagens).
- `js/`
  - `armazenamento.js`: persistência e sincronização de dados via `localStorage`, com dados iniciais de exemplo.
  - `validacao.js`: validações e utilitários reutilizáveis (telefone com DDD, moeda, datas, texto).
  - `calculadora.js`: regra de cálculo de subtotal/desconto/total replicada da `CalculadoraPedido` do Java.
  - `common.js`: utilitários gerais de navegação.
  - `login.js`: validação de login, exibição de mensagens e controle de sessão local.
  - `menu.js`: indicadores do dia e listagem de pedidos recentes.
  - `clientes.js`: regras de cadastro, busca, edição e exclusão de clientes com bloqueio por vínculo em pedidos.
  - `produtos.js`: regras de cadastro, filtro, edição e exclusão de produtos com bloqueio por vínculo em pedidos.
  - `pedidos.js`: composição de pedido, inclusão/remoção de itens e cálculo em tempo real.
  - `entregas.js`: contadores por situação, filtro, seleção e atualização de entrega.

## Como abrir o sistema

1. Abra o arquivo `index.html` diretamente no navegador.
2. Use o login de exemplo:
   - Usuário: `admin`
   - Senha: `admin123`

> Não é necessário servidor local. Esta etapa foi desenvolvida para funcionar somente no navegador.

## Navegação entre telas

Após autenticar, use o menu lateral para navegar entre **Menu principal**, **Clientes**, **Produtos**, **Pedidos** e **Entregas**.

## Observação da fase

Esta fase contempla apenas o **front-end**. Não há back-end nem conexão com banco de dados neste projeto.
