## ADDED Requirements

### Requirement: Dashboard mensal com resumo financeiro
O sistema SHALL exibir um dashboard interativo com o resumo financeiro do mês selecionado, incluindo: total gasto, total recebido, saldo do mês, gráfico de pizza por categoria e lista das maiores despesas.

Transações com `isInvestment: true` e entradas SHALL ser excluídas do cálculo de "total gasto".

#### Scenario: Visualizar dashboard do mês atual
- **WHEN** o usuário abre a aba Dashboard
- **THEN** o app exibe o mês atual com total gasto, total recebido, saldo, gráfico de pizza com percentual por categoria e as 5 maiores despesas do mês

#### Scenario: Navegar entre meses
- **WHEN** o usuário toca nas setas de navegação (anterior/próximo) no dashboard
- **THEN** o app atualiza todos os dados e gráficos para o mês selecionado

#### Scenario: Tocar em fatia do gráfico de pizza
- **WHEN** o usuário toca em uma fatia do gráfico de pizza
- **THEN** o app exibe o total gasto naquela categoria no mês e oferece navegação para a lista filtrada por essa categoria

#### Scenario: Dashboard sem dados importados
- **WHEN** o usuário acessa o dashboard e não há dados importados para o mês selecionado
- **THEN** o app exibe uma mensagem de estado vazio com botão de atalho para importar extrato

#### Scenario: Indicador de transações pendentes de revisão
- **WHEN** o mês exibido tem transações com status `pending_review`
- **THEN** o dashboard exibe um badge/alerta com o número de transações pendentes de classificação

---

### Requirement: Seção separada de investimentos
O sistema SHALL exibir uma seção dedicada no dashboard para transações de investimento (RDB), separada dos gastos, mostrando total aplicado, total resgatado e saldo líquido de investimentos do mês.

#### Scenario: Visualizar resumo de investimentos
- **WHEN** o mês tem transações de `Aplicação RDB` ou `Resgate RDB`
- **THEN** o dashboard exibe uma seção "Investimentos" com total aplicado, total resgatado e saldo líquido (não incluído no total de gastos)

#### Scenario: Mês sem movimentação de investimentos
- **WHEN** o mês não tem transações de investimento
- **THEN** a seção de investimentos é ocultada do dashboard
