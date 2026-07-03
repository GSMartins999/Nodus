## Why

O usuário controlava seus gastos mensais manualmente em planilhas CSV, registrando cada despesa com descrição, valor e data por mês. Esse processo é tedioso, propenso a erros e pouco escalável. A ideia é automatizar esse processo: o usuário importa o extrato mensal do banco (Nubank, formato `.csv`) e o app classifica automaticamente cada transação por categoria e destinatário, exibindo um painel de controle financeiro completo.

## What Changes

- Criação de um novo app web (Next.js) do zero, sem codebase existente
- Upload de arquivos `.csv` exportados do Nubank (formato: `Data, Valor, Identificador, Descrição`)
- Classificação automática de transações por categoria (Alimentação, Transporte, Moradia, Lazer, etc.)
- Identificação do destinatário/origem de cada transação a partir da descrição
- Dashboard mensal com totais por categoria e resumo geral
- Histórico de extratos importados para comparação entre meses
- Possibilidade de corrigir/ajustar a classificação manualmente

## Capabilities

### New Capabilities

- `csv-import`: Leitura e parsing do arquivo `.csv` do Nubank, validação do formato e exibição das transações brutas
- `transaction-classifier`: Classificação automática de cada transação em uma categoria (ex: Alimentação, Transporte, Moradia, Contas/Serviços, Lazer, Investimentos, Transferências, Outros) e identificação do destinatário com base na coluna `Descrição`
- `monthly-dashboard`: Painel mensal com resumo de gastos por categoria, total gasto, total recebido e saldo, com gráficos visuais
- `transaction-history`: Listagem detalhada de todas as transações do mês com filtros por categoria, tipo (entrada/saída) e destinatário
- `manual-correction`: Interface para o usuário ajustar a categoria ou descrição de uma transação classificada incorretamente

### Modified Capabilities

*(Projeto novo — sem capabilities existentes a modificar)*

## Impact

- **Tecnologia**: Next.js (App Router), TypeScript, Tailwind CSS
- **Dependências novas**: biblioteca de parsing CSV (papaparse), biblioteca de gráficos (recharts ou chart.js), armazenamento local (localStorage ou IndexedDB para persistência sem backend)
- **Sem backend necessário inicialmente**: todo o processamento ocorre no cliente (browser), sem envio de dados sensíveis a servidores externos
- **Formato de extrato suportado**: Nubank `.csv` com colunas `Data, Valor, Identificador, Descrição`
- **Regras de classificação**: baseadas em matching de texto na coluna `Descrição` (ex: `IFD*` → iFood/Alimentação, `PG *99 RIDE` → 99/Transporte, `CEMIG` → Energia/Contas, `COPASA` → Água/Contas, `ALARES` → Internet/Contas, etc.)
