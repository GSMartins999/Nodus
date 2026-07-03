# Tasks: Advanced Classification, Multi-Month Trends & Premium Animations

Lista de tarefas ordenadas para a implementação completa dos novos recursos:

- [ ] **T1: Implementar o Smart Tokenizer e Testes Unitários**
  - Criar a função `cleanEstablishmentName` em `src/lib/classifier.ts`
  - Escrever testes unitários em `src/lib/classifier.test.ts` cobrindo pelo menos 10 formatos diferentes de descrições brutas do Nubank

- [ ] **T2: Implementar Aprendizado Passivo de Categorias**
  - Modificar [TransactionDetailScreen.tsx](file:///c:/Users/giova/Desktop/AppEconomia/nodus-app/src/screens/TransactionDetailScreen.tsx) para interceptar alterações na categoria
  - Integrar o *Smart Tokenizer* para limpar a descrição da transação
  - Apresentar um modal de confirmação do Expo/React Native perguntando se deseja salvar a regra para futuras transações
  - Gravar a regra localmente e inseri-la no fluxo de sync em caso de confirmação positiva

- [ ] **T3: Criar Queries de Histórico de Tendências e Hooks**
  - Implementar método na camada de repositório SQLite para buscar agregados dos últimos 6 meses
  - Criar o hook customizado `useMonthlyTrends` exposto na camada de banco de dados do app para gerenciar o estado da consulta

- [ ] **T4: Implementar o Gráfico de Tendências no Dashboard**
  - Adicionar o bloco de tendência no topo de [DashboardScreen.tsx](file:///c:/Users/giova/Desktop/AppEconomia/nodus-app/src/screens/DashboardScreen.tsx)
  - Configurar e renderizar o componente `BarChart` da biblioteca `react-native-gifted-charts` alimentado com os dados reais agrupados pelo hook de histórico

- [ ] **T5: Criar e Integrar o Componente `<ScalePressable>`**
  - Criar `src/components/ScalePressable.tsx` contendo o Pressable animado com efeito de mola (`Animated.spring`)
  - Substituir os `TouchableOpacity` nos cards e botões principais das abas de Dashboard, Alertas, Importação e Configurações pelo novo componente

- [ ] **T6: Adicionar Entrada Animada nas Barras de Categorias**
  - Modificar a renderização das barras horizontais de categorias para usar preenchimento animado (`Animated.timing`) ao entrar na tela do Dashboard

- [ ] **T7: Validar Integridade e Testar**
  - Executar tipagem com `npx tsc --noEmit`
  - Rodar suíte de testes de regressão com `npm run test`
  - Validar a usabilidade do app localmente
