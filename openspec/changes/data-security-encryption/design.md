# Design: Data Security & Client-Side Encryption

## Context

Este documento define a arquitetura e detalhes técnicos para a implementação de segurança e isolamento de dados no aplicativo Nodus. O principal requisito é garantir que as transações financeiras pessoais importadas pelos usuários sejam acessadas estritamente por eles, mesmo quando sincronizadas com o Firebase Firestore. 

---

## Goals / Non-Goals

### Goals
- **Isolamento Total**: Garantir que as regras de segurança do Firestore (`firestore.rules`) bloqueiem qualquer acesso a dados que não pertençam ao usuário autenticado.
- **Criptografia Zero-Knowledge**: Cifrar campos confidenciais das transações (`description`, `value`, `category`, `date`) no lado do cliente usando AES-256 antes da sincronização remota.
- **Gerenciamento de Chaves**: Gerar chaves criptográficas seguras localmente no dispositivo e persistir via `expo-secure-store`.
- **Compatibilidade Offline**: Manter o banco SQLite local descriptografado (seguro pelo isolamento padrão do sandbox do sistema operacional) para garantir máxima performance do app.

### Non-Goals
- Criptografia do banco de dados SQLite local (fora de escopo por razões de performance e complexidade nativa no Expo managed workflow).
- Criptografia de dados públicos/estáticos (regras padrões do sistema).

---

## Decisions

### D1 — Criptografia Simétrica Baseada em AES-256 no Cliente

**Decisão**: Usar o algoritmo AES-256-CBC (Advanced Encryption Standard) implementado via biblioteca leve (como `crypto-js` ou `aes-js`) no cliente.

**Razão**: AES-256 é o padrão da indústria para criptografia simétrica robusta. Cifrar os dados no cliente (Client-Side Encryption) garante que o servidor do Firestore nunca veja ou processe informações financeiras em texto plano.

---

### D2 — Armazenamento de Chaves via `expo-secure-store`

**Decisão**: Gerar uma chave criptográfica aleatória de 256 bits para o usuário e armazená-la no chaveiro seguro do sistema operacional (Keystore no Android, Keychain no iOS) usando `expo-secure-store`.

**Razão**: O `expo-secure-store` fornece criptografia de hardware integrada, isolando chaves de criptografia e garantindo que elas não possam ser lidas por outros aplicativos ou extraídas do dispositivo.

**Fluxo de Chaves**:
1. No primeiro login do usuário, o app verifica se existe uma chave associada ao `uid` do usuário no `SecureStore`.
2. Se não existir, o app gera uma chave aleatória segura de 256 bits (usando um gerador seguro ou UUIDs/hashes de alta entropia) e a salva no `SecureStore` sob a chave `nodus_key_${uid}`.
3. Se existir, o app a carrega em memória para realizar operações de criptografia/descriptografia de payloads de sync.

---

### D3 — Regras de Segurança do Firebase Firestore

**Decisão**: Configurar as regras de segurança do Firestore para impor acesso restrito por UID.

**Razão**: Impede que requisições maliciosas ou modificadas de clientes tentem ler ou escrever nos documentos de outros usuários.

**Regras Propostas (`firestore.rules`)**:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## Data Structure Changes

### Firestore Encrypted Schema
No Firestore, em vez de enviar os campos da transação abertos, enviaremos um payload contendo a string criptografada e o mês/ano (necessários para consultas de sync sem descriptografia):

```
/users/{userId}/
  transactions/{transactionId}
    id: string                  ← UUID original da transação (texto plano)
    month: string (YYYY-MM)     ← Mês e ano (texto plano, para queries de sync por período)
    encryptedPayload: string    ← Payload AES-256 contendo JSON stringificado criptografado
    updatedAt: timestamp        ← Timestamp de controle de sync (texto plano)
```

**JSON stringificado que será criptografado dentro do `encryptedPayload`**:
```json
{
  "date": "2026-06-15",
  "value": -150.25,
  "description": "Supermercado BH",
  "category": "Alimentação",
  "categoryId": "cat-food-123",
  "status": "classified",
  "isInvestment": false
}
```

---

## Verification Plan

### Automated Tests
- Criar testes unitários para a classe `CryptoManager` cobrindo:
  - Geração de chave criptográfica estável.
  - Cifragem correta do objeto de transação.
  - Decifragem do payload criptografado retornando os dados corretos originais.
  - Casos de erro (chave inválida ou payload corrompido).

### Manual Verification
- **Teste de Regras**: Tentar ler o caminho `/users/USER_A/transactions` estando logado como `USER_B` no emulador ou simulador, garantindo que o Firebase retorne `Permission Denied`.
- **Inspeção do Console**: Verificar no painel web do Firebase Firestore se os campos das transações sincronizadas estão de fato ilegíveis (criptografados na propriedade `encryptedPayload`).
