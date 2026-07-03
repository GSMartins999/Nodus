## ADDED Requirements

### Requirement: Classificação automática por regras de texto
O sistema SHALL classificar automaticamente cada transação importada aplicando regras de matching de texto (case-insensitive) sobre a coluna `Descrição` do extrato. As regras padrão são imutáveis e definidas no código. As regras aprendidas pelo usuário têm prioridade sobre as regras padrão.

Transações identificadas como `Aplicação RDB` ou `Resgate RDB` SHALL ser marcadas com `isInvestment: true` e excluídas dos totais mensais de gastos.

Transações com valor positivo (entradas/recebimentos) SHALL ser classificadas como entradas e não computadas como gasto.

#### Scenario: Transação reconhecida por regra padrão
- **WHEN** a descrição da transação contém um padrão reconhecido (ex: `IFD*` → Alimentação)
- **THEN** a transação é salva com a categoria correspondente e status `classified`

#### Scenario: Transação reconhecida por regra aprendida do usuário
- **WHEN** o nome do destinatário da transação coincide com uma regra salva pelo usuário
- **THEN** a transação é classificada com a categoria da regra aprendida (prioridade sobre regras padrão) e status `classified`

#### Scenario: Transação não reconhecida por nenhuma regra
- **WHEN** nenhuma regra padrão ou aprendida se aplica à transação
- **THEN** a transação é salva com status `pending_review` e aparece como alerta na aba de Alertas

#### Scenario: Transação de investimento (RDB)
- **WHEN** a descrição contém `Aplicação RDB` ou `Resgate RDB`
- **THEN** a transação é salva com `isInvestment: true` e não é contabilizada no total de gastos mensais

#### Scenario: Transação de entrada (valor positivo)
- **WHEN** o valor da transação é positivo
- **THEN** a transação é marcada como entrada e não é contabilizada nos gastos mensais

---

### Requirement: Revisão manual e aprendizado por destinatário
O sistema SHALL permitir que o usuário classifique manualmente transações com status `pending_review`. Após a classificação, o sistema SHALL oferecer ao usuário a opção de salvar uma regra de aprendizado vinculada ao nome do destinatário.

#### Scenario: Usuário classifica transação pendente
- **WHEN** o usuário toca em uma transação com alerta de revisão e seleciona uma categoria
- **THEN** a transação é atualizada para status `classified` com a categoria selecionada e `updatedAt` renovado

#### Scenario: Sistema oferece salvar regra de aprendizado
- **WHEN** o usuário classifica uma transação de Pix com destinatário identificável
- **THEN** o sistema exibe: "Salvar essa regra? Futuros Pix para [Nome] serão classificados como [Categoria]" com opções "Sim, salvar" e "Não, só essa vez"

#### Scenario: Usuário confirma salvar regra
- **WHEN** o usuário confirma salvar a regra de aprendizado
- **THEN** a regra é persistida no SQLite e no Firebase, vinculando o nome do destinatário à categoria escolhida

#### Scenario: Regra aprendida aplicada em importação futura
- **WHEN** uma nova importação contém transação cujo destinatário coincide com uma regra salva
- **THEN** a transação é classificada automaticamente com a categoria da regra, sem gerar alerta

---

### Requirement: Gerenciamento de regras aprendidas
O sistema SHALL permitir que o usuário visualize, edite e exclua as regras de classificação aprendidas.

#### Scenario: Usuário visualiza lista de regras
- **WHEN** o usuário acessa Settings → Regras de Classificação
- **THEN** o app exibe todas as regras salvas com nome do destinatário, categoria associada e data de criação

#### Scenario: Usuário edita uma regra
- **WHEN** o usuário seleciona uma regra e escolhe nova categoria
- **THEN** a regra é atualizada e transações futuras com esse destinatário seguem a nova classificação

#### Scenario: Usuário exclui uma regra
- **WHEN** o usuário exclui uma regra de aprendizado
- **THEN** a regra é removida; transações já classificadas por ela não são alteradas; novas transações com esse destinatário voltarão a gerar alertas
