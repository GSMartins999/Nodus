## Context

App mobile pessoal chamado **Nodus** ("nó/conexão" — une relatórios complexos em um único centro). Todo o código do app reside na pasta `nodus-app/` dentro do diretório `AppEconomia/`. O app substitui planilhas CSV manuais de controle financeiro. O usuário (único) utiliza o Nubank como banco principal e exporta extratos mensais em `.csv`. O app deve importar esses arquivos, classificar automaticamente cada transação por categoria, permitir revisão manual e exibir um dashboard interativo. Os dados ficam no dispositivo (SQLite) com sincronização automática para Firebase Firestore para backup/histórico em nuvem.

**Stack decidida:** Expo (React Native), Android, SQLite via `expo-sqlite`, Firebase Auth + Firestore, `expo-document-picker`, `expo-print`, `expo-sharing`.

---

## Goals / Non-Goals

**Goals:**
- App mobile Android (Expo) offline-first com sync automático para Firebase
- Importação de CSV do Nubank via `expo-document-picker`
- Classificação automática de transações por regras de texto, com alertas para transações não reconhecidas
- Sistema de aprendizado por nome do destinatário (confirmação antes de salvar regra)
- Dashboard mensal com gráfico de pizza por categoria
- Exportação de relatório em PDF e CSV
- Categorias padrão (imutáveis) + categorias customizadas (CRUD completo)
- Exclusão de investimentos (RDB) do total mensal
- Detecção de importação duplicada com confirmação de substituição
- Autenticação via Google (Firebase Auth) para isolar dados por usuário
- Sync last-write-wins baseado em UUID + timestamp `updatedAt`

**Non-Goals:**
- Suporte a outros bancos (Itaú, Bradesco, PicPay) — escopo futuro
- Importação das planilhas históricas 2024/2025 (formato diferente, migração manual futura)
- Limites de gasto por categoria / alertas de orçamento — escopo futuro
- Versão iOS — escopo futuro
- Multi-usuário ou compartilhamento de dados

---

## Decisions

### D1 — Expo ao invés de React Native CLI puro

**Decisão:** Usar Expo (managed workflow).

**Razão:** O projeto depende de `expo-sqlite`, `expo-document-picker`, `expo-print`, `expo-sharing` e `expo-file-system` — todos disponíveis no ecossistema Expo sem configuração nativa adicional. Com Expo Go o usuário pode testar no celular sem build. O Firebase JS SDK funciona normalmente com Expo.

**Alternativa descartada:** React Native CLI puro exigiria `react-native-sqlite-storage` (mais complexo de configurar), `react-native-document-picker` e configuração manual de Android Studio.

---

### D2 — SQLite como storage primário (offline-first)

**Decisão:** `expo-sqlite` como fonte de verdade local, Firebase Firestore como backup/sync remoto.

**Razão:** SQLite é nativo no Android e funciona completamente offline. O usuário precisa acessar e importar extratos sem depender de internet. Todos os reads/writes primários são feitos no SQLite; o Firebase é atualizado em background quando online.

**Alternativa descartada:** AsyncStorage — sem suporte a queries relacionais. MMKV — sem suporte a dados relacionais complexos.

---

### D3 — UUID do Nubank como chave primária

**Decisão:** Usar o campo `Identificador` do CSV do Nubank (UUID v4) como `id` da transação no SQLite e no Firebase.

**Razão:** O Nubank já garante unicidade por transação. Isso elimina o risco de duplicatas ao reimportar o mesmo extrato, simplifica a detecção de importação duplicada (checar se UUIDs já existem no banco) e garante consistência no sync Firebase (upsert por UUID).

**Alternativa descartada:** Gerar UUID próprio no app — perde a garantia de idempotência ao reimportar.

---

### D4 — Estratégia de sync: last-write-wins por `updatedAt`

**Decisão:** Cada registro tem `updatedAt` (timestamp ISO). No sync, se o mesmo UUID existir no local e no Firebase, vence o registro com `updatedAt` mais recente.

**Razão:** App de uso pessoal em dispositivo único. Conflitos reais são improváveis. A complexidade de um merge CRDT ou operational transform não se justifica.

**Detalhe:** O sync ocorre automaticamente em background quando há conexão. Um indicador visual (spinner/badge) mostra quando está sincronizando. A fila de sync persiste no SQLite para garantir que operações offline sejam enviadas quando reconectar.

---

### D5 — Classificação por regras de texto + camada de aprendizado

**Decisão:** Dois níveis de classificação:
1. **Regras padrão** (hardcoded por código de estabelecimento na descrição do extrato)
2. **Regras aprendidas** (salvas pelo usuário após revisão manual, baseadas no nome do destinatário)

Se nenhuma regra se aplicar → transação fica com status `PENDING_REVIEW` e aparece como alerta no app.

**Regras padrão por padrão de texto (case-insensitive):**

| Padrão na Descrição | Categoria |
|---|---|
| `IFD*`, `IFOOD` | Alimentação |
| `PG *99 RIDE`, `99* POP`, `99* 99NEGOCIA`, `UBER` | Transporte |
| `CEMIG` | Contas (Energia) |
| `COPASA` | Contas (Água) |
| `ALARES`, `TELEFONICA`, `VIVO`, `OI `, `CLARO` | Contas (Internet/Telefone) |
| `SPOTIFY`, `NETFLIX`, `DISNEY`, `HBO`, `AMAZON PRIME` | Contas (Streaming) |
| `VIACAO SANTA CRUZ`, `ONIBUS`, `PASSAGEM ONIBUS` | Transporte |
| `APLICAÇÃO RDB`, `RESGATE RDB` | Investimentos *(excluído do total)* |
| `PAGAMENTO DE FATURA`, `PAGAMENTO DE BOLETO` | Fatura Cartão |
| `LOJAS AMERICANAS`, `MERCADO LIVRE`, `SHEIN`, `RENNER`, `KABUM`, `TERABYTE` | Compras/Shopping |
| `ACADEMIA`, `SMARTFIT` | Saúde |
| `FARMACIA`, `DROGARIA`, `NATUS FARMA` | Saúde |
| `BARBEARIA` | Pessoal/Beleza |
| `ZIG *`, `INGRESSO`, `BOLICHE` | Lazer |
| `TRANSFERÊNCIA RECEBIDA`, `RESGATE RDB` | Entrada *(não conta como gasto)* |

**Razão:** Matching por substring é simples, auditável e não requer IA. O usuário pode ver e entender por que uma transação foi classificada de determinada forma.

---

### D6 — Categorias padrão imutáveis + categorias custom com CRUD

**Decisão:**
- **Padrão (system):** Alimentação, Transporte, Moradia, Contas, Lazer, Saúde, Educação, Compras/Shopping, Pessoal/Beleza, Fatura Cartão, Investimentos, Outros — não podem ser excluídas nem renomeadas
- **Custom (user):** CRUD completo. Ao excluir uma categoria custom que tem transações vinculadas, essas transações são movidas para "Outros"

---

### D7 — Estrutura de dados no Firebase Firestore

```
/users/{uid}/
  transactions/{transactionId}   ← UUID do Nubank
    id: string
    date: string (ISO)
    value: number
    description: string
    category: string
    categoryId: string
    status: 'classified' | 'pending_review'
    isInvestment: boolean
    month: string (YYYY-MM)
    updatedAt: timestamp

  categories/{categoryId}
    id: string
    name: string
    type: 'system' | 'user'
    color: string
    updatedAt: timestamp

  classification_rules/{ruleId}
    id: string
    recipientName: string        ← nome do destinatário (Pix)
    categoryId: string
    createdAt: timestamp
    updatedAt: timestamp

  imported_months/{month}        ← para detectar importação duplicada
    month: string (YYYY-MM)
    fileName: string
    importedAt: timestamp
```

---

### D8 — Fluxo de importação duplicada

1. Usuário seleciona arquivo CSV → app lê o período (do nome do arquivo ou da primeira/última data)
2. App verifica se `imported_months/{YYYY-MM}` já existe no SQLite local
3. Se existir → modal de confirmação: *"Você já importou dados de Abril/2026. Deseja substituir?"*
4. Se confirmar → deleta transações existentes do mês e reimporta
5. Se cancelar → aborta importação

---

### D9 — Estrutura de telas (navegação)

```
Stack Navigator
├── Auth
│   └── LoginScreen          ← Google Sign-In
│
└── Main (Tab Navigator)
    ├── Dashboard             ← Gráfico pizza + resumo mensal
    ├── Transactions          ← Lista com filtros (categoria, tipo, mês)
    ├── Alerts                ← Transações pendentes de classificação
    ├── Import                ← Upload de CSV + histórico de importações
    └── Settings
        ├── Categories        ← Gerenciar categorias custom
        ├── Rules             ← Ver/editar regras de classificação aprendidas
        └── Account           ← Info do usuário + sync manual + logout
```

---

### D10 — Identidade Visual e Temas Baseados no Stitch (Dark Mode Premium)

**Decisão:**
Adotar o design de alta fidelidade gerado no Stitch AI para a interface do aplicativo Nodus, padronizando os elementos visuais:
- **Esquema de Cores**:
  - Fundo Principal (`background`): `#0F172A` (Slate 950 com tom de azul profundo).
  - Cards e Seções (`surface-container`): `#1E293B` (Slate 900) ou translucidez com `rgba(30, 41, 59, 0.7)` e desfoque `backdrop-filter: blur(12px)` (Glassmorphism).
  - Bordas e Divisores: `#334155` (Slate 800) para manter bordas nítidas ("crisp-edges").
  - Cores de Destaque: Indigo (`#6366F1` e `#A5B4FC`) para status ativo, links, botões primários e indicadores visuais.
  - Brilhos Ambientais (`ambient-glow`): Efeitos de gradiente difuso (blur) no fundo do app em tons de Indigo para profundidade visual.
- **Componentes e Layouts**:
  - **Autenticação**: Card de login bento-style integrado com logo hexagonal centralizado e botões de ação arredondados de alto contraste.
  - **Dashboard**: Cartões de resumo horizontais, gráfico Doughnut de 12px de largura com indicador numérico interno e legenda de categorias com marcadores redondos coloridos.
  - **Transações**: Barra de busca com input escuro e filtro por abas horizontais com pílulas arredondadas (`rounded-full`).
  - **Revisão Manual (Alertas)**: Lista de cartões com selects integrados de categorias e opção switchable para salvar regras de classificação no SQLite/Firestore.
  - **Importação**: Área retangular de upload com bordas pontilhadas/tracejadas em azul e tabela histórica de meses importados com botão de lixeira vermelho.

---

## Risks / Trade-offs

| Risco | Mitigação |
|---|---|
| Nubank muda o formato do CSV | Parser isolado em módulo único (`src/lib/nubank-parser.ts`). Fácil de atualizar sem impactar o resto do app. |
| Sync falha em background (app fechado) | Fila de sync persistida no SQLite. Na próxima abertura do app, a fila é processada. |
| Regra de classificação aprendida classifica errado | Usuário pode ver, editar e excluir qualquer regra em Settings → Rules |
| Firebase Firestore custa dinheiro se uso crescer | Plano Spark (gratuito): 1GB storage, 50k reads/dia, 20k writes/dia — mais que suficiente para uso pessoal. |
| `expo-sqlite` tem limitações em queries complexas | Para o MVP as queries são simples (filter por mês, categoria). Se necessário, migrar para `drizzle-orm` com `expo-sqlite` no futuro. |
| Exportação de PDF em dispositivos Android antigos pode ser lenta | Usar `expo-print` com template HTML simples e otimizado. |

---

## Migration Plan

1. Inicializar projeto Expo: `npx create-expo-app@latest AppEconomia`
2. Configurar Firebase (projeto no console, `google-services.json` para Android)
3. Configurar Google Sign-In (SHA-1 fingerprint no Firebase Console)
4. Implementar SQLite schema e migrations
5. Implementar autenticação
6. Implementar import CSV + parser Nubank
7. Implementar classificação automática
8. Implementar dashboard + gráficos
9. Implementar sistema de alertas + aprendizado
10. Implementar exportação PDF/CSV
11. Implementar sync Firebase
12. Importar os 3 extratos de exemplo (Abril, Maio, Junho 2026) para validação
13. Build APK via EAS Build para instalação no dispositivo

---

## Open Questions

- Nenhuma — todas as decisões de arquitetura foram definidas nas sessões de alinhamento com o usuário.
