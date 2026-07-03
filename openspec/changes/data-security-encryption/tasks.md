# Tasks: Data Security & Client-Side Encryption

As tarefas a seguir devem ser executadas em sequência lógica para implementar com segurança o isolamento de dados por usuário e a criptografia local antes do sync:

- [ ] **T1: Instalar Dependências de Criptografia**
  - Instalar `expo-secure-store` no projeto Expo (`npx expo install expo-secure-store`)
  - Instalar a biblioteca `crypto-js` no projeto (`npm install crypto-js --legacy-peer-deps`)
  - Instalar tipos TypeScript de `crypto-js` como devDependency (`npm install --save-dev @types/crypto-js --legacy-peer-deps`)

- [ ] **T2: Definir Regras de Segurança do Firestore**
  - Criar/atualizar o arquivo de regras de segurança do Firestore (`firestore.rules`) no diretório do projeto
  - Configurar as regras para restringir acesso de leitura/escrita aos dados de `/users/{uid}/` somente se `request.auth.uid == uid`
  - Publicar as novas regras no console do Firebase

- [ ] **T3: Implementar o `CryptoManager`**
  - Criar a classe/serviço `CryptoManager` em `src/lib/crypto.ts`
  - Implementar método para buscar ou gerar de forma segura uma chave de criptografia de 256 bits no dispositivo usando `expo-secure-store` vinculada ao `uid` do usuário
  - Implementar método de criptografia de objetos transações usando `AES-256` (retornando uma string criptografada)
  - Implementar método de descriptografia de payload retornando o objeto de transação descriptografado

- [ ] **T4: Integrar Criptografia no Sync Manager**
  - Modificar a rotina de envio de transações locais para o Firestore: serializar os dados no formato criptografado (`id`, `month`, `encryptedPayload`, `updatedAt`)
  - Modificar a rotina de recebimento de transações do Firestore: ler `encryptedPayload`, descriptografar localmente usando a chave do usuário obtida pelo `CryptoManager` antes de inserir ou atualizar no banco SQLite local

- [ ] **T5: Escrever Testes Unitários de Segurança**
  - Criar arquivo de teste `src/lib/crypto.test.ts` para testar exaustivamente o `CryptoManager`
  - Validar fluxos de criptografia e descriptografia corretos
  - Validar persistência e recuperação segura da chave no `SecureStore` (mockado para ambiente de testes)

- [ ] **T6: Validar e Monitorar em Tempo Real**
  - Rodar o app, realizar novos registros e sincronizar com o banco Firebase
  - Acessar o console Firebase web e atestar que os dados estão totalmente criptografados (ilegíveis para terceiros) no banco
  - Validar que a navegação e geração de relatórios continuam operando normalmente offline e online
