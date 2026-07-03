## ADDED Requirements

### Requirement: Listagem de transações com filtros
O sistema SHALL exibir a lista completa de transações do mês com capacidade de filtrar por categoria, tipo (entrada/saída/investimento) e busca por texto na descrição.

#### Scenario: Listar todas as transações do mês
- **WHEN** o usuário acessa a aba Transações
- **THEN** o app exibe todas as transações do mês atual ordenadas por data (mais recentes primeiro), com data, descrição resumida, valor e categoria

#### Scenario: Filtrar por categoria
- **WHEN** o usuário seleciona uma categoria no filtro
- **THEN** a lista exibe apenas as transações daquela categoria com subtotal visível

#### Scenario: Filtrar por tipo
- **WHEN** o usuário seleciona "Somente saídas", "Somente entradas" ou "Investimentos"
- **THEN** a lista é filtrada pelo tipo correspondente

#### Scenario: Buscar por texto
- **WHEN** o usuário digita no campo de busca
- **THEN** a lista é filtrada para mostrar apenas transações cuja descrição contém o texto buscado

#### Scenario: Ver detalhes de uma transação
- **WHEN** o usuário toca em uma transação
- **THEN** o app exibe os detalhes completos: data, descrição completa, valor, categoria atual, tipo de transação e opção para reclassificar

#### Scenario: Reclassificar uma transação já classificada
- **WHEN** o usuário toca em "Reclassificar" nos detalhes de uma transação
- **THEN** o app exibe seletor de categoria; após seleção, a transação é atualizada e o sistema oferece salvar regra de aprendizado

---

### Requirement: Alertas de transações pendentes de revisão
O sistema SHALL destacar e centralizar todas as transações com status `pending_review` em uma aba dedicada de Alertas para que o usuário as classifique.

#### Scenario: Visualizar alertas pendentes
- **WHEN** o usuário acessa a aba Alertas
- **THEN** o app exibe todas as transações com status `pending_review`, agrupadas por mês, com badge indicando a quantidade total

#### Scenario: Classificar transação pelo alerta
- **WHEN** o usuário toca em uma transação na aba Alertas e seleciona uma categoria
- **THEN** a transação é atualizada para `classified`, removida da lista de alertas e o badge é decrementado

#### Scenario: Sem alertas pendentes
- **WHEN** não há transações com status `pending_review`
- **THEN** a aba Alertas exibe mensagem de "Nenhuma transação pendente" e o badge não é exibido
