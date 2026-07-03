## 1. Inicialização do Projeto Expo

- [x] 1.1 Criar projeto Expo dentro da pasta `nodus-app`: `npx create-expo-app@latest nodus-app --template blank-typescript` (nome do app: **Nodus**)
- [x] 1.2 Instalar dependências principais: `expo-sqlite`, `expo-document-picker`, `expo-print`, `expo-sharing`, `expo-file-system`
- [x] 1.3 Instalar dependências de navegação: `@react-navigation/native`, `@react-navigation/bottom-tabs`, `@react-navigation/stack`
- [x] 1.4 Instalar Firebase JS SDK: `firebase`
- [x] 1.5 Instalar biblioteca de gráficos: `react-native-gifted-charts` ou `victory-native`
- [x] 1.6 Instalar utilitários: `uuid`, `date-fns`, `papaparse` (parser CSV)
- [x] 1.7 Configurar `tsconfig.json` com paths absolutos (`@/components`, `@/lib`, etc.)
- [x] 1.8 Criar estrutura de pastas do projeto: `src/screens`, `src/components`, `src/lib`, `src/hooks`, `src/store`, `src/types`

## 2. Configuração Firebase

- [ ] 2.1 Criar projeto no Firebase Console e habilitar Authentication (Google Sign-In) e Firestore
- [ ] 2.2 Baixar `google-services.json` e configurar no projeto Expo (via `app.json` / `app.config.ts`)
- [x] 2.3 Criar arquivo `src/lib/firebase.ts` com inicialização do Firebase App, Auth e Firestore
- [ ] 2.4 Configurar regras de segurança do Firestore: cada usuário só acessa seus próprios dados (`/users/{uid}/...`)
- [ ] 2.5 Obter SHA-1 do keystore de desenvolvimento e registrar no Firebase Console para Google Sign-In Android
- [ ] 2.6 Testar conexão com Firebase (Auth + Firestore) em ambiente de desenvolvimento

## 3. Banco de Dados Local (SQLite)

- [x] 3.1 Criar arquivo `src/lib/database.ts` com inicialização do banco SQLite via `expo-sqlite`
- [x] 3.2 Criar schema SQL e executar migrations iniciais
- [x] 3.3 Criar funções de acesso ao banco: `getTransactions`, `upsertTransaction`, `deleteTransactionsByMonth`, etc.
- [x] 3.4 Popular categorias padrão do sistema no primeiro uso
- [x] 3.5 Criar hook `useDatabase` para acesso reativo ao SQLite

## 4. Autenticação

- [x] 4.1 Criar `src/screens/LoginScreen.tsx` com layout de tela de login e botão "Entrar com Google"
- [x] 4.2 Implementar fluxo de Google Sign-In com Firebase Auth
- [x] 4.3 Criar `AuthContext` com estado do usuário autenticado e funções `signIn` / `signOut`
- [x] 4.4 Implementar persistência de sessão (usuário continua logado ao reabrir o app)
- [x] 4.5 Configurar navegação condicional: se não autenticado → LoginScreen; se autenticado → App principal

## 5. Navegação Principal

- [x] 5.1 Criar Stack Navigator raiz com telas: `Login` e `MainApp`
- [x] 5.2 Criar Tab Navigator com abas: Dashboard, Transações, Alertas, Importar, Configurações
- [x] 5.3 Configurar ícones das abas e badge numérico na aba Alertas (quantidade de `pending_review`)
- [x] 5.4 Implementar `SafeAreaView` em todas as telas

## 6. Parser e Importação de CSV

- [x] 6.1 Criar `src/lib/nubank-parser.ts` com função que lê e valida CSV do Nubank (colunas: Data, Valor, Identificador, Descrição)
- [x] 6.2 Implementar detecção do período do arquivo (via nome do arquivo ou datas das transações)
- [x] 6.3 Criar `src/screens/ImportScreen.tsx` com botão de seleção de arquivo via `expo-document-picker`
- [x] 6.4 Implementar verificação de importação duplicada: checar `imported_months` antes de processar
- [x] 6.5 Implementar modal de confirmação de substituição de mês já importado
- [x] 6.6 Ao confirmar importação: deletar transações do mês, inserir novas, registrar em `imported_months`
- [x] 6.7 Exibir resultado da importação: total de transações importadas e quantas ficaram `pending_review`
- [x] 6.8 Exibir lista histórica de meses importados na tela de Importação

## 7. Classificação Automática de Transações

- [x] 7.1 Criar `src/lib/classifier.ts` com as regras padrão de classificação por padrão de texto
- [x] 7.2 Implementar lógica de classificação: regras aprendidas têm prioridade → regras padrão → `pending_review`
- [x] 7.3 Implementar identificação de transações de investimento (RDB) e marcação com `is_investment: true`
- [x] 7.4 Implementar identificação de entradas (valor positivo) com categoria especial
- [ ] 7.5 Testar classificador com os 3 extratos de exemplo da pasta `exemplo/`

## 8. Dashboard

- [x] 8.1 Criar `src/screens/DashboardScreen.tsx` com layout de cabeçalho com mês atual e navegação entre meses
- [x] 8.2 Implementar cálculo de: total gasto (excluindo investimentos e entradas), total recebido, saldo do mês
- [x] 8.3 Implementar gráfico de pizza interativo com legenda por categoria e percentual
- [x] 8.4 Implementar seção de "Maiores despesas" (top 5 do mês)
- [x] 8.5 Implementar seção de Investimentos (total aplicado, total resgatado, saldo líquido) — visível apenas se houver movimentação
- [x] 8.6 Exibir badge/alerta de transações `pending_review` no dashboard com navegação para aba Alertas
- [x] 8.7 Implementar estado vazio (sem dados importados) com botão de atalho para Importar
- [x] 8.8 Implementar botões de exportação PDF e CSV no dashboard

## 9. Lista de Transações

- [x] 9.1 Criar `src/screens/TransactionsScreen.tsx` com lista ordenada por data (mais recentes primeiro)
- [x] 9.2 Implementar componente de item de transação: data, descrição resumida, valor, badge de categoria
- [x] 9.3 Implementar filtro por categoria (dropdown/chips)
- [x] 9.4 Implementar filtro por tipo (Saídas / Entradas / Investimentos)
- [x] 9.5 Implementar busca por texto na descrição
- [x] 9.6 Criar `src/screens/TransactionDetailScreen.tsx` com todos os campos e opção de reclassificar
- [x] 9.7 Implementar modal de seleção de categoria para reclassificação

## 10. Sistema de Alertas e Aprendizado

- [x] 10.1 Criar `src/screens/AlertsScreen.tsx` com lista de transações `pending_review` agrupadas por mês
- [x] 10.2 Implementar fluxo de classificação inline na aba Alertas (seletor de categoria + confirmar)
- [x] 10.3 Após classificar transação de Pix com destinatário identificável, exibir modal: "Salvar regra para [Nome]?"
- [x] 10.4 Ao confirmar regra: salvar em `classification_rules` no SQLite (e enfileirar sync)
- [x] 10.5 Atualizar badge da aba Alertas em tempo real conforme transações são classificadas

## 11. Gerenciamento de Categorias e Regras

- [x] 11.1 Criar `src/screens/CategoriesScreen.tsx` com lista de categorias padrão (sem opção de editar/excluir) e categorias customizadas (com CRUD)
- [x] 11.2 Implementar formulário de criação de categoria customizada (nome + seletor de cor)
- [x] 11.3 Implementar edição de categoria customizada
- [x] 11.4 Implementar exclusão de categoria customizada com tratamento de transações vinculadas (migrar para "Outros")
- [x] 11.5 Criar `src/screens/RulesScreen.tsx` com lista de regras de classificação aprendidas
- [x] 11.6 Implementar edição de regra (mudar categoria associada)
- [x] 11.7 Implementar exclusão de regra de aprendizado

## 12. Exportação (PDF e CSV)

- [x] 12.1 Criar `src/lib/pdf-generator.ts` com template HTML para relatório mensal (cabeçalho, resumo, gráfico, lista de transações)
- [x] 12.2 Implementar geração de PDF via `expo-print` e abertura do compartilhamento nativo (`expo-sharing`)
- [x] 12.3 Criar `src/lib/csv-exporter.ts` com geração de CSV estruturado (colunas: Data, Descrição, Valor, Categoria, Tipo, Status)
- [x] 12.4 Implementar exportação CSV com gravação temporária via `expo-file-system` e compartilhamento via `expo-sharing`
- [x] 12.5 Tratar transações `pending_review` no PDF com seção separada e aviso no cabeçalho

## 13. Sincronização Firebase

- [x] 13.1 Criar `src/lib/sync.ts` com função de sync que lê a `sync_queue` do SQLite e envia ao Firestore
- [x] 13.2 Implementar lógica de upsert no Firestore por UUID com resolução last-write-wins (por `updatedAt`)
- [x] 13.3 Implementar listener de conectividade (`NetInfo`) para acionar sync automático ao reconectar
- [x] 13.4 Implementar indicador visual de sync (spinner no header/status bar) durante sincronização
- [x] 13.5 Implementar download de dados do Firebase no primeiro login (para restaurar histórico em novo dispositivo)
- [x] 13.6 Criar tela de Conta em Settings com: e-mail do usuário, status do último sync e botão de sync manual
- [ ] 13.7 Testar comportamento offline: importar extrato sem internet, reconectar e verificar sync

## 14. Tela de Configurações

- [x] 14.1 Criar `src/screens/SettingsScreen.tsx` como Stack Navigator com itens: Categorias, Regras, Conta
- [x] 14.2 Implementar tela de Conta com info do usuário (foto Google, e-mail), status de sync e botão de logout

## 15. Validação com Dados Reais

- [ ] 15.1 Importar os 3 extratos de exemplo da pasta `exemplo/` (Abril, Maio, Junho 2026) no app
- [ ] 15.2 Verificar classificação automática das transações conhecidas (99, iFood, Cemig, Copasa, etc.)
- [ ] 15.3 Verificar que transações RDB são excluídas do total de gastos
- [ ] 15.4 Verificar que "Pagamento de fatura" é classificado como "Fatura Cartão"
- [ ] 15.5 Testar fluxo de revisão de alertas e aprendizado de regra por destinatário
- [ ] 15.6 Testar exportação PDF e CSV com dados reais
- [ ] 15.7 Testar sync com Firebase (online e offline)

## 16. Build e Instalação

- [ ] 16.1 Configurar `eas.json` para build de desenvolvimento Android
- [ ] 16.2 Gerar APK de desenvolvimento via `eas build --platform android --profile development`
- [ ] 16.3 Instalar APK no dispositivo Android e realizar teste final com dados reais

## 17. Implementação do Design System do Stitch (Dark Premium)

- [ ] 17.1 Padronizar variáveis de cores no StyleSheet global (fundo `#0F172A`, cards `#1E293B`, bordas `#334155`, destaques `#6366F1` e `#A5B4FC`)
- [ ] 17.2 Atualizar `LoginScreen` com bento-card centralizado, glow de fundo, campos de senha com revelação dinâmica e botões de alta fidelidade
- [ ] 17.3 Refatorar `DashboardScreen` adicionando cartões horizontais, centralizando o gráfico em rosca de 12px com texto interno de saldo total e legenda com marcadores de cores
- [ ] 17.4 Estilizar `TransactionsScreen` com input de busca limpo e barra de categorias em pílulas horizontais (`rounded-full`)
- [ ] 17.5 Ajustar `AlertsScreen` (Revisão Manual) com alertas de destaque e cartões de transações com seletores integrados e opção switchable para aprendizado de regras
- [ ] 17.6 Reformular `ImportScreen` com caixa pontilhada de drag-and-drop e listagem histórica com ícones de lixeira em vermelho accent
- [ ] 17.7 Otimizar Safe Areas e paddings de rodapé no `AppNavigator` para evitar sobreposição em todas as telas

