## ADDED Requirements

### Requirement: Exportar relatório em PDF
O sistema SHALL gerar e compartilhar um relatório mensal em PDF contendo: resumo financeiro do mês, gráfico de pizza por categoria e listagem detalhada de todas as transações classificadas.

#### Scenario: Exportar PDF do mês atual
- **WHEN** o usuário toca em "Exportar PDF" no dashboard
- **THEN** o app gera um PDF com o relatório do mês exibido e abre o seletor de compartilhamento nativo do Android (compartilhar via WhatsApp, salvar em Downloads, enviar por e-mail, etc.)

#### Scenario: PDF com transações pendentes de revisão
- **WHEN** o mês exportado tem transações com status `pending_review`
- **THEN** o PDF inclui essas transações em uma seção separada "Transações não classificadas" e exibe aviso no cabeçalho do relatório

---

### Requirement: Exportar dados em CSV
O sistema SHALL permitir exportar as transações do mês selecionado em formato CSV estruturado e classificado, substituindo a necessidade de manter planilhas manuais.

O CSV exportado SHALL ter as colunas: `Data, Descrição, Valor, Categoria, Tipo, Status`.

#### Scenario: Exportar CSV do mês atual
- **WHEN** o usuário toca em "Exportar CSV" no dashboard
- **THEN** o app gera um arquivo CSV com todas as transações do mês (incluindo a classificação) e abre o seletor de compartilhamento nativo do Android

#### Scenario: CSV exportado com dados corretos
- **WHEN** o CSV é gerado
- **THEN** o arquivo contém todas as transações do mês, com categoria preenchida (ou "Pendente" para `pending_review`), investimentos marcados como tipo "Investimento" e entradas marcadas como tipo "Entrada"
