# Proposal: Data Security & Client-Side Encryption

## Why

Atualmente, o aplicativo Nodus sincroniza as transações financeiras importadas em texto plano para o Firebase Firestore. Embora o banco de dados seja protegido pelas regras de segurança de acesso, os dados de transações financeiras pessoais (descrições de compras, valores e hábitos de consumo) são extremamente sensíveis. 

Para garantir a privacidade absoluta do usuário:
1. **Isolamento de Dados**: Devemos garantir que cada usuário tenha acesso estrito apenas aos seus próprios dados de transações, regras e categorias.
2. **Criptografia de Ponta a Ponta (Zero-Knowledge)**: Os dados confidenciais de transações devem ser criptografados diretamente no dispositivo do usuário antes de serem sincronizados na nuvem (Firebase Firestore). Dessa forma, mesmo que a base de dados em nuvem seja exposta ou acessada por administradores, os dados financeiros permanecem inelegíveis (criptografados).

---

## What Changes

- **Integração de Criptografia Simétrica (AES-256)**: Implementação de rotina de criptografia no cliente para cifrar campos confidenciais de transações (`description`, `value`, `category`, `date`) antes da sincronização.
- **Geração Segura de Chaves**: Criação de uma chave de criptografia única por usuário, gerada localmente no dispositivo e armazenada de forma segura na área protegida do sistema operacional (`expo-secure-store`).
- **Regras de Segurança do Firestore**: Configuração de regras rígidas de segurança no Firebase Firestore baseadas em ID de usuário (`request.auth.uid`) para garantir isolamento absoluto a nível de servidor.
- **Rotinas de Sincronização Adaptadas**: O sincronizador serializará as transações em formato criptografado no Firestore, enquanto o aplicativo as descriptografará em memória ao baixá-las para exibição.

---

## Capabilities

### New Capabilities

- `client-side-encryption`: Módulo de criptografia e descriptografia que utiliza AES-256 para cifrar os campos sensíveis da transação em uma string base64 unificada (payload criptografado) e decifrá-los localmente.
- `secure-key-manager`: Gerador de chaves criptográficas de 256 bits geradas de forma pseudo-aleatória segura (CSPRNG) no primeiro login do usuário, armazenando e recuperando a chave usando o `expo-secure-store`.
- `firestore-security-policy`: Conjunto de regras de acesso (Firestore Rules) declaradas para garantir que qualquer operação em `/users/{uid}/` seja validada contra `request.auth.uid == uid`.

### Modified Capabilities

- `sync-manager`: Modificado para enviar o payload de transação criptografado (`encryptedPayload`) ao Firestore em vez dos campos de texto plano, e descriptografar os registros baixados antes de atualizá-los no SQLite local.

---

## Impact

- **Segurança de Nuvem**: Garantia de confidencialidade (a infraestrutura do Firebase armazena apenas hashes/payloads cifrados).
- **Dependências**: Adição de `crypto-js` para suporte a criptografia AES no React Native e `expo-secure-store` para armazenamento seguro de chaves de criptografia.
- **Persistência Local**: O SQLite local continuará armazenando os dados em texto plano para garantir performance em consultas locais e gráficos imediatos. Como o sandbox do Android/iOS já isola os dados do aplicativo de outros apps, o foco de proteção da cifragem está na transmissão e armazenamento em nuvem (Firestore).
