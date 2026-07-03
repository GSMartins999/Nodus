# Design: Advanced Classification, Multi-Month Trends & Premium Animations

## Context

Este documento técnico detalha as escolhas de design e engenharia para implementar inteligência de texto nas categorias, análise de tendências multimensais e micro-animações táteis no aplicativo Nodus.

---

## Decisions

### D1 — Algoritmo de Limpeza de Texto (Smart Tokenizer)

**Decisão**: Criar a função `cleanEstablishmentName(description: string): string` em `src/lib/classifier.ts`.

**Especificação do Filtro**:
1.  **Conversão**: Caixa alta (`toUpperCase()`).
2.  **Prefixos a remover**: `PG *`, `PAG*`, `ZIG *`, `EBN *`, `COMPRA `, `COMPRA ELETRONICA `, `PIX - ENVIADO - `, `PIX - RECEBIDO - `.
3.  **Remoção de lixo (Regex)**:
    *   Datas: `\b\d{2}/\d{2}\b` (ex: `15/06`).
    *   Identificadores e parcelas: `\b\d+X\d+\b` ou `\b\d+ DE \d+\b` (ex: `2X3`, `1 de 10`).
    *   Códigos numéricos longos no final da string: `\b\d{4,}\b`.
    *   Sufixos de cidades/estados (opcional ou baseados em lista curta): ex: `SAO PAULO`, `BELO HORIZO`.
4.  **Ajuste de espaços**: Remover espaços duplicados e espaços no início/fim.

*Exemplo*: `PG *MERCADO LIVRE 15/06 SAO PAU` ➔ `MERCADO LIVRE`.

---

### D2 — Modal de Confirmação no Aprendizado Passivo

**Decisão**: Na tela de detalhes da transação ([TransactionDetailScreen.tsx](file:///c:/Users/giova/Desktop/AppEconomia/nodus-app/src/screens/TransactionDetailScreen.tsx)), se a categoria selecionada mudar e for diferente da original:
1.  O app calcula o nome limpo do estabelecimento usando o *Smart Tokenizer*.
2.  Exibe um modal/alerta sutil:
    *   *Mensagem*: `"Deseja criar uma regra de classificação para futuras transações de '[Nome Limpo]' irem para a categoria '[Nova Categoria]'?"`
    *   *Opções*: `"Apenas esta"` / `"Salvar regra para futuras"`.
3.  Se o usuário escolher criar a regra, salvamos localmente no SQLite e enfileiramos no Sync Manager para replicação remota.

---

### D3 — Agregação SQLite e Histórico Multimensal

**Decisão**: Implementar a query de agregação no repositório de transações e expor através do hook `useMonthlyTrends`.

**Query Otimizada**:
```sql
SELECT 
  month,
  SUM(CASE WHEN value < 0 AND isInvestment = 0 THEN ABS(value) ELSE 0 END) as totalExpenses,
  SUM(CASE WHEN value > 0 AND isInvestment = 0 THEN value ELSE 0 END) as totalIncome
FROM transactions
GROUP BY month
ORDER BY month ASC
LIMIT 6;
```
Essa query retorna os dados ordenados cronologicamente, fornecendo uma base perfeita para renderização de gráficos temporais de barras.

---

### D4 — Gráfico de Tendências no Dashboard

**Decisão**: Exibir o gráfico no topo da aba de Dashboard. Usar a biblioteca pre-instalada no `package.json` (`react-native-gifted-charts`) para renderizar um gráfico de barras comparativo (Bar Chart) lado a lado:
-   **Barra Verde**: Total Income (Entradas)
-   **Barra Vermelha**: Total Expenses (Saídas)
-   **Label X**: Mês formatado (ex: `Abr`, `Mai`, `Jun`)

O gráfico terá largura 100% e altura de 160px, encaixando-se no layout Bento-style do app.

---

### D5 — Sistema de Micro-Animações Táteis (Spring Scale)

**Decisão**: Criar um componente wrapper reutilizável `<ScalePressable>` em `src/components/ScalePressable.tsx`.

**Implementação**:
```tsx
import React, { useRef } from 'react';
import { Animated, Pressable, PressableProps } from 'react-native';

interface ScalePressableProps extends PressableProps {
  children: React.ReactNode;
}

export function ScalePressable({ children, style, ...props }: ScalePressableProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.95,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 8,
    }).start();
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
```

Usaremos este componente em substituição aos `TouchableOpacity` nos principais cards e botões do aplicativo.

---

## Verification Plan

### Testes Automatizados
- Adicionar testes de unidade em `src/lib/classifier.test.ts` validando o algoritmo de tokenização sob vários padrões de strings complexas do Nubank.

### Testes Manuais
- Verificar as transições de toque na tela principal e o preenchimento animado de categorias.
- Atestar se a troca de categorias na tela de detalhes de fato aciona a confirmação de nova regra e se novas importações respeitam essa regra.
