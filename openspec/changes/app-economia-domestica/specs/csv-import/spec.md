## ADDED Requirements

### Requirement: Importar arquivo CSV do Nubank
O sistema SHALL permitir que o usuário selecione um arquivo `.csv` exportado pelo Nubank do armazenamento do dispositivo Android, processe seu conteúdo e persista as transações no banco de dados local (SQLite).

O arquivo CSV do Nubank tem o formato:
```
Data,Valor,Identificador,Descrição
01/04/2026,-24.20,uuid,Compra no débito - PG *99 RIDE
```

O campo `Identificador` (UUID v4) SHALL ser usado como chave primária da transação.

#### Scenario: Usuário seleciona arquivo CSV válido
- **WHEN** o usuário toca em "Importar extrato" e seleciona um arquivo `.csv` do Nubank
- **THEN** o app lê e valida o arquivo, exibe uma prévia com total de transações encontradas e aguarda confirmação do usuário

#### Scenario: Usuário confirma importação de arquivo novo
- **WHEN** o usuário confirma a importação de um mês ainda não importado
- **THEN** o app processa todas as linhas, persiste as transações no SQLite com status `classified` ou `pending_review`, e exibe o resultado com quantidade de transações importadas e quantas precisam de revisão

#### Scenario: Usuário importa o mesmo mês duas vezes
- **WHEN** o usuário seleciona um CSV cujo período (YYYY-MM) já existe no registro de importações
- **THEN** o app exibe um modal de confirmação: "Você já importou dados de [Mês/Ano]. Deseja substituir?" com opções "Substituir" e "Cancelar"

#### Scenario: Usuário confirma substituição de mês já importado
- **WHEN** o usuário confirma a substituição
- **THEN** o app remove todas as transações do mês anterior e importa as novas, mantendo o UUID como chave

#### Scenario: Arquivo CSV com formato inválido
- **WHEN** o usuário seleciona um arquivo que não corresponde ao formato do Nubank (colunas divergentes ou arquivo vazio)
- **THEN** o app exibe uma mensagem de erro informando que o formato não é reconhecido e cancela a importação

#### Scenario: Visualizar histórico de importações
- **WHEN** o usuário acessa a tela de Importação
- **THEN** o app exibe uma lista com todos os meses já importados, a data da importação e o nome do arquivo original
