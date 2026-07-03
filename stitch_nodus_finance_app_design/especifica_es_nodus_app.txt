# Especificações de Design do App Nodus (para o Stitch AI)

Use as especificações e prompts abaixo diretamente no **Stitch AI** para gerar os mockups das telas do aplicativo **Nodus**.

---

## 🎨 1. Sistema de Design e Cores (Tema Dark Premium)

Configure estas cores globais e padrões no gerador:

* **Fundo Principal (Background)**: `#0F172A` (Slate 950)
* **Containers / Cards**: `#1E293B` (Slate 900)
* **Bordas e Divisores**: `#334155` (Slate 800)
* **Texto Primário**: `#F1F5F9` (Slate 100)
* **Texto Secundário / Placeholders**: `#94A3B8` (Slate 400)
* **Cor de Destaque (Accent)**: `#6366F1` (Indigo 500)
* **Cor de Destaque Secundária**: `#A5B4FC` (Indigo 300)
* **Tipografia**: Fonte **Inter**, com pesos Regular (400), Medium (500), Semi-Bold (600) e Bold (700).

---

## 📱 2. Prompts de Geração de Telas (Copie e cole no Stitch)

### Tela 1: Login e Cadastro (Login & Sign Up Screen)
```text
A modern dark-mode mobile authentication screen for a personal finance app named "Nodus". 
- Background: #0F172A.
- Top section: A stylized glowing abstract geometric logo (a hexagon icon "⬡" in a rounded container with purple glow), followed by the text "Nodus" in bold white 32px font, and a subtitle "Sua economia em um único centro" in gray.
- Form container: A slate-colored card (#1E293B) with 20px rounded corners and subtle shadows.
- Form Fields: 
  1. E-mail Input: Dark input field (#0F172A) with a gray border (#334155) and placeholder "Ex: seuemail@provedor.com".
  2. Senha Input: Password field with dark dots and placeholder "Mínimo 6 caracteres".
- Action Button: A primary solid white button (#F1F5F9) with bold black text (#0F172A) that reads "Entrar".
- Switch Mode Link: Centered link text in indigo (#6366F1) saying "Não tem uma conta? Cadastre-se" to toggle to creation mode.
```

### Tela 2: Dashboard Principal (Dashboard Screen)
```text
A premium dark-mode mobile dashboard interface for the personal finance app "Nodus".
- Background: #0F172A.
- Header: Text "Nodus" in bold white on the left. On the right, two small pill-shaped buttons styled as outlines in indigo (#A5B4FC) displaying "PDF" and "CSV".
- Month Selector: A centered row widget with small navigation buttons "‹" and "›" on the sides of a bold month title "Abril 2026".
- Summary Cards: A horizontal row with three cards (#1E293B, border #334155, rounded 16px):
  1. Card "Gasto" containing red text (-R$ 1.500,00).
  2. Card "Recebido" containing green text (+R$ 4.200,00).
  3. Card "Saldo" containing white text (R$ 2.700,00).
- Chart Section: A centered Doughnut (pie) chart with a 12px ring stroke. In the center of the ring, displays the text "R$ 1.500,00" (total expense) in bold and "total" in gray below it.
- Legend List: Stacked category list rows below the chart. Each row has a colored dot (e.g. orange, blue, green), the category name (e.g., Alimentação, Transporte), and the spent amount.
- Bottom Navigation Bar: Fixed bottom bar (#0F172A) with 5 tabs: "Dashboard" (active, colored #A5B4FC), "Transações", "Alertas" (with a red notification badge), "Importar", and "Config".
```

### Tela 3: Histórico de Transações (Transactions Screen)
```text
A clean mobile transaction history ledger screen for a personal finance app.
- Background: #0F172A.
- Header: Large bold title "Transações" in white.
- Search Bar: A full-width search input field (#1E293B) with border #334155, placeholder text "Buscar transação...", and a small search icon on the left.
- Filters Row: A horizontal scrolling row of filter chips: "Todos" (active solid indigo #6366F1), "Saídas", "Entradas", and "Investimentos" (inactive outlined chips in gray).
- Transaction List: A vertical list of transaction items separated by thin lines. Each item has:
  - Left side: Date ("01/04/2026" in small gray text) and Description ("PG *99 RIDE" or "Lojas Americanas" in white). Below the description, a small rounded badge for the category name with transparent background and colored borders (e.g., blue border for "Transporte").
  - Right side: Value in bold ("- R$ 24,20" in red, or "+ R$ 150,00" in green).
- Bottom Navigation Bar is present.
```

### Tela 4: Alertas de Transações Pendentes (Alerts Screen)
```text
A mobile dashboard alerts screen for review and categorization of transactions in a finance app.
- Background: #0F172A.
- Header: Title "Revisão Manual" in white.
- Alert Banner: A banner notifying "Você tem 3 transações que precisam de classificação".
- Transaction Card List: Cards representing unclassified transactions. Each card has:
  - Date, original raw description (e.g. "RobertoSoares" or "Pix Enviado"), and value.
  - A dropdown/select field styled in #0F172A with border #334155, displaying a placeholder "Selecione a Categoria".
  - A checkbox or switch on the right labeled "Salvar regra para este destinatário" (to remember this option in the future).
  - An approve button "Confirmar" styled as a solid indigo button (#6366F1) at the bottom right of the card.
- Bottom Navigation Bar is present.
```

### Tela 5: Importador de Extratos (Import Screen)
```text
A file import screen for uploading statements in a dark-mode personal finance app.
- Background: #0F172A.
- Header: Title "Importar Extrato" in white.
- Upload Area: A large rectangular area with a dashed indigo border (#6366F1) on background #1E293B. Contains a large green arrow icon pointing down into an inbox tray, and text helper "Selecionar CSV do Nubank" in gray.
- History List: Below the upload area, a list title "Histórico de Importações". Inside, rows representing previously imported months:
  - Each row shows: Month (e.g. "Junho 2026"), filename (e.g. "extrato_jun.csv"), and transaction count (e.g., "78 transações").
  - A trash bin icon button in red at the right end of each row to delete/remove the import.
- Bottom Navigation Bar is present.
```

### Tela 6: Configurações do App (Settings Screen)
```text
A clean mobile settings screen for a dark-mode finance app.
- Background: #0F172A.
- Header: Title "Configurações" in white.
- Settings List: Categorized menu list rows with chevron indicators "›" on the right:
  1. Menu option: "Categorias" (Manage custom categories) with a box icon.
  2. Menu option: "Regras de Classificação" (View learned rules) with a tag icon.
  3. Menu option: "Minha Conta" (Account details & Sync status) with a profile icon.
- Under "Minha Conta" sub-view:
  - User details (email and display name).
  - A large button "Sincronizar Agora" in outlined indigo.
  - A red danger zone button at the bottom labeled "Sair da Conta".
- Bottom Navigation Bar is present.
```
