import { getUserEncryptionKey, encryptData, decryptData } from './crypto';

// Mock expo-secure-store
jest.mock('expo-secure-store', () => {
  const store: Record<string, string> = {};
  return {
    getItemAsync: jest.fn(async (key: string) => store[key] || null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store[key] = value;
    }),
  };
});

describe('CryptoManager Unit Tests', () => {
  const testUid = 'user-test-123';
  const testData = {
    id: 'tx-999',
    description: 'iFood R$ 45,90',
    value: -45.90,
    categoryName: 'Alimentação',
    isInvestment: false,
  };

  it('should generate, save, and reuse a secure encryption key for a user', async () => {
    // 1. Retrieve key (first time - should generate)
    const key1 = await getUserEncryptionKey(testUid);
    expect(key1).toBeDefined();
    expect(key1.length).toBe(64);

    // 2. Retrieve key again (second time - should reuse same key)
    const key2 = await getUserEncryptionKey(testUid);
    expect(key2).toBe(key1);

    // 3. Different user should get a different key
    const otherKey = await getUserEncryptionKey('other-user');
    expect(otherKey).toBeDefined();
    expect(otherKey).not.toBe(key1);
  });

  it('should encrypt and decrypt transaction data correctly', async () => {
    const key = await getUserEncryptionKey(testUid);

    // Encrypt
    const encrypted = encryptData(testData, key);
    expect(encrypted).toBeDefined();
    expect(typeof encrypted).toBe('string');
    expect(encrypted).not.toBe(JSON.stringify(testData)); // Should be cipher text

    // Decrypt
    const decrypted = decryptData(encrypted, key);
    expect(decrypted).toBeDefined();
    expect(decrypted).toEqual(testData);
  });

  it('should throw an error when trying to decrypt with a wrong key', async () => {
    const key = await getUserEncryptionKey(testUid);
    const encrypted = encryptData(testData, key);

    const wrongKey = 'wrong_encryption_key_12345678901234567890';
    expect(() => {
      decryptData(encrypted, wrongKey);
    }).toThrow();
  });
});
