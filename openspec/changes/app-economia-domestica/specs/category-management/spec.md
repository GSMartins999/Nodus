## ADDED Requirements

### Requirement: Categorias padrão do sistema (imutáveis)
O sistema SHALL ter um conjunto fixo de categorias padrão que não podem ser excluídas, renomeadas ou desativadas pelo usuário.

Categorias padrão:
- Alimentação
- Transporte
- Moradia
- Contas
- Lazer
- Saúde
- Educação
- Compras/Shopping
- Pessoal/Beleza
- Fatura Cartão
- Investimentos *(exibida apenas na seção de investimentos, excluída do total de gastos)*
- Outros

#### Scenario: Tentativa de excluir categoria padrão
- **WHEN** o usuário tenta excluir uma categoria padrão do sistema
- **THEN** o app não exibe opção de exclusão para categorias padrão e impede qualquer ação de remoção

#### Scenario: Categorias padrão sempre disponíveis
- **WHEN** o usuário abre o seletor de categorias em qualquer ponto do app
- **THEN** todas as categorias padrão estão disponíveis para seleção, independente de categorias customizadas existirem ou não

---

### Requirement: Gerenciamento de categorias customizadas
O sistema SHALL permitir que o usuário crie novas categorias personalizadas, além das padrão, com nome e cor definidos pelo usuário. Categorias customizadas podem ser editadas e excluídas.

#### Scenario: Criar nova categoria customizada
- **WHEN** o usuário acessa Settings → Categorias e toca em "Nova Categoria"
- **THEN** o app exibe formulário com campos Nome e Cor; ao salvar, a categoria é persistida no SQLite e sincronizada com o Firebase

#### Scenario: Editar categoria customizada
- **WHEN** o usuário seleciona uma categoria customizada e edita nome ou cor
- **THEN** as alterações são salvas e refletidas em todas as telas que exibem essa categoria

#### Scenario: Excluir categoria customizada sem transações vinculadas
- **WHEN** o usuário exclui uma categoria customizada que não tem transações vinculadas
- **THEN** a categoria é removida do SQLite e do Firebase

#### Scenario: Excluir categoria customizada com transações vinculadas
- **WHEN** o usuário tenta excluir uma categoria customizada que tem transações vinculadas
- **THEN** o app exibe aviso: "X transações classificadas como [Nome] serão movidas para Outros. Deseja continuar?" com opções "Confirmar" e "Cancelar"

#### Scenario: Confirmação de exclusão com migração de transações
- **WHEN** o usuário confirma a exclusão de categoria com transações vinculadas
- **THEN** todas as transações daquela categoria são atualizadas para "Outros" e a categoria é removida

---

### Requirement: Sincronização automática com Firebase Firestore
O sistema SHALL sincronizar automaticamente os dados locais (SQLite) com o Firebase Firestore quando houver conexão com a internet, usando UUID como chave e `updatedAt` para resolução de conflitos (last-write-wins).

#### Scenario: Sync automático ao reconectar
- **WHEN** o app detecta conexão com a internet após período offline
- **THEN** o app sincroniza automaticamente as operações pendentes da fila local com o Firebase, exibindo um indicador visual durante o processo

#### Scenario: Indicador visual de sincronização
- **WHEN** a sincronização está em andamento
- **THEN** o app exibe um indicador (spinner/ícone) na interface informando que o sync está acontecendo

#### Scenario: Sync concluído com sucesso
- **WHEN** a sincronização é concluída sem erros
- **THEN** o indicador é ocultado e o dado mais recente (por `updatedAt`) prevalece em caso de conflito

#### Scenario: Operações realizadas offline
- **WHEN** o usuário realiza operações (classificar, importar, criar categoria) sem conexão
- **THEN** as operações são persistidas no SQLite e enfileiradas localmente para sync quando a conexão for restabelecida

---

### Requirement: Autenticação com Google
O sistema SHALL exigir autenticação via Google (Firebase Auth) para acesso ao app, garantindo que os dados no Firebase Firestore sejam isolados por usuário.

#### Scenario: Primeiro acesso ao app
- **WHEN** o usuário abre o app pela primeira vez
- **THEN** o app exibe tela de login com botão "Entrar com Google"

#### Scenario: Login bem-sucedido
- **WHEN** o usuário autentica com Google com sucesso
- **THEN** o app carrega os dados do usuário do Firebase (se houver histórico) e exibe o dashboard

#### Scenario: Sessão persistida
- **WHEN** o usuário já está autenticado e reabre o app
- **THEN** o app restaura a sessão automaticamente sem exigir novo login

#### Scenario: Logout
- **WHEN** o usuário acessa Settings → Conta e toca em "Sair"
- **THEN** a sessão é encerrada, os dados locais são mantidos no SQLite e o app retorna para a tela de login
