# Proposal: Advanced Classification, Multi-Month Trends & Premium Animations

## Why

O aplicativo Nodus possui uma base sólida de controle de extratos, mas para se tornar um assistente financeiro de excelência com experiência "Premium" (estética Stitch), necessita de três evoluções cruciais:
1.  **Aprendizado Passivo & Inteligência de Texto**: Atualmente, regras só são sugeridas em revisões pendentes. Precisamos aprender de forma passiva quando o usuário edita uma categoria nas telas de detalhes, além de limpar melhor os nomes de estabelecimentos (tokenização inteligente) para evitar regras duplicadas ou sujas.
2.  **Visão Macro (Tendências Multimensais)**: Os usuários gerenciam melhor suas finanças quando enxergam a evolução dos gastos e receitas nos últimos meses. Falta um dashboard de histórico comparativo direto no app.
3.  **Experiência Viva (Micro-animações)**: Para se destacar visualmente, o app deve responder fisicamente aos toques (efeito mola/spring) e possuir entradas suaves de preenchimento (progress bars) que tragam dinamismo à navegação.

---

## What Changes

-   **Algoritmo de Tokenização**: Implementação de limpeza avançada de descrições de compras (removendo números de transações, datas, sufixos de cidades e prefixos de adquirentes).
-   **Fluxo de Aprendizado Passivo**: Ao alterar uma categoria na tela [TransactionDetailScreen.tsx](file:///c:/Users/giova/Desktop/AppEconomia/nodus-app/src/screens/TransactionDetailScreen.tsx), o app oferecerá a opção de criar uma regra automática para aquele estabelecimento.
-   **Dashboard de Tendências**: Nova seção no topo da Dashboard com um gráfico de barras acumulado dos últimos 6 meses, comparando Entradas vs. Saídas.
-   **Micro-animações no Toque**: Injeção de reações táteis de escalonamento elástico (`Animated.spring`) em todos os cards, botões de exportação e itens de lista.
-   **Animação de Carregamento**: Preenchimento progressivo e animado das barras de categorias do Dashboard ao entrar na tela.

---

## Capabilities

### New Capabilities

-   `smart-text-tokenizer`: Função utilitária que limpa strings de transações, gerando chaves limpas para regras (ex: `PAG*SUPERMERCADO 15/06` ➔ `SUPERMERCADO`).
-   `multi-month-trends`: Camada de consulta local SQLite agregada por mês e exibição de gráfico de barras com suporte a biblioteca de gráficos instalada.
-   `tactile-spring-interactions`: HOC (High-Order Component) ou Hook utilitário para aplicar animações de escala suave ao toque em qualquer elemento clicável.

### Modified Capabilities

-   `manual-correction`: Atualizada para interceptar modificações de categoria e disparar o fluxo de aprendizado passivo.
-   `monthly-dashboard`: Expandido para incluir o bloco de tendências multimensais.

---

## Impact

-   **Tecnologia & Desempenho**: Usaremos a biblioteca nativa `Animated` do React Native (sem dependências pesadas adicionais) configurada com `useNativeDriver: true` sempre que possível, garantindo 60 FPS estáveis mesmo em aparelhos de entrada.
-   **Banco de Dados**: Criação de índices ou queries otimizadas agrupadas por mês no SQLite local.
-   **Experiência de Usuário**: Passa de um utilitário de entrada estático para uma ferramenta de insights ágil e visualmente deslumbrante.
