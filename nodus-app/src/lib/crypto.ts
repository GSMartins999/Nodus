import * as SecureStore from 'expo-secure-store';
import CryptoJS from 'crypto-js';

/**
 * Gets the user's custom encryption key from SecureStore.
 * If the key doesn't exist, it generates a new high-entropy key and stores it securely.
 */
export async function getUserEncryptionKey(uid: string): Promise<string> {
  if (!uid) {
    throw new Error('User ID is required to retrieve encryption key.');
  }

  const storageKey = `nodus_key_${uid}`;
  try {
    let key = await SecureStore.getItemAsync(storageKey);
    if (!key) {
      // Generate a high-entropy random key (64 chars)
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
      let generatedKey = '';
      for (let i = 0; i < 64; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        generatedKey += chars.charAt(randomIndex);
      }
      
      await SecureStore.setItemAsync(storageKey, generatedKey);
      key = generatedKey;
    }
    return key;
  } catch (error) {
    console.error('Failed to get/generate encryption key:', error);
    throw new Error('Não foi possível obter a chave de segurança do dispositivo.');
  }
}

/**
 * Encrypts any JS object or value using AES-256 with the provided key.
 * Returns a base64 encrypted string.
 */
export function encryptData(data: any, key: string): string {
  try {
    const jsonString = JSON.stringify(data);
    return CryptoJS.AES.encrypt(jsonString, key).toString();
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('Falha ao criptografar dados.');
  }
}

/**
 * Decrypts a base64 encrypted string using AES-256 with the provided key.
 * Returns the parsed JS object or value.
 */
export function decryptData(encryptedText: string, key: string): any {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedText, key);
    const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
    if (!decryptedText) {
      throw new Error('Decrypted text is empty. Wrong key or corrupted payload.');
    }
    return JSON.parse(decryptedText);
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Falha ao descriptografar dados.');
  }
}
