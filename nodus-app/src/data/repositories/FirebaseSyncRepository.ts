import * as SQLite from 'expo-sqlite';
import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
} from 'firebase/firestore';
import { db as firestoreDb } from '@/lib/firebase';
import { SyncRepository } from '@/domain/repositories/SyncRepository';
import { SyncQueueItem, Transaction, Category, ClassificationRule } from '@/domain/entities';
import { getDatabase } from './SQLiteRepository';
import { getUserEncryptionKey, encryptData, decryptData } from '@/lib/crypto';

export class FirebaseSyncRepository implements SyncRepository {
  constructor(
    private getLocalTransactions: () => Promise<Transaction[]>,
    private getLocalCategories: () => Promise<Category[]>,
    private getLocalRules: () => Promise<ClassificationRule[]>,
    private saveTransactionLocally: (t: Transaction) => Promise<void>,
    private saveCategoryLocally: (c: Category) => Promise<void>,
    private saveRuleLocally: (r: ClassificationRule) => Promise<void>
  ) {}

  // ─── Sync Queue (Local SQLite) ──────────────────────────────────────────────

  async enqueue(item: SyncQueueItem): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT OR REPLACE INTO sync_queue (id, entity_type, entity_id, operation, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [item.id, item.entityType, item.entityId, item.operation, item.createdAt]
    );
  }

  async getQueue(): Promise<SyncQueueItem[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>('SELECT * FROM sync_queue ORDER BY created_at ASC');
    return rows.map(r => ({
      id: r.id,
      entityType: r.entity_type as any,
      entityId: r.entity_id,
      operation: r.operation as any,
      createdAt: r.created_at,
    }));
  }

  async remove(id: string): Promise<void> {
    const database = await getDatabase();
    await database.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
  }

  // ─── Firebase Push/Pull ────────────────────────────────────────────────────

  async pushToRemote(uid: string, queue: SyncQueueItem[]): Promise<void> {
    const key = await getUserEncryptionKey(uid);
    for (const item of queue) {
      const ref = doc(firestoreDb, 'users', uid, item.entityType + 's', item.entityId);

      if (item.operation === 'delete') {
        await deleteDoc(ref);
      } else {
        let data: any = null;
        if (item.entityType === 'transaction') {
          const list = await this.getLocalTransactions();
          const orig = list.find(t => t.id === item.entityId);
          if (orig) {
            // Encrypt sensitive transaction fields
            const payloadToEncrypt = {
              date: orig.date,
              value: orig.value,
              description: orig.description,
              categoryId: orig.categoryId,
              categoryName: orig.categoryName,
              status: orig.status,
              type: orig.type,
              isInvestment: orig.isInvestment,
            };
            const encrypted = encryptData(payloadToEncrypt, key);
            data = {
              id: orig.id,
              month: orig.month,
              encryptedPayload: encrypted,
              updatedAt: orig.updatedAt || new Date().toISOString(),
            };
          }
        } else if (item.entityType === 'category') {
          const list = await this.getLocalCategories();
          data = list.find(c => c.id === item.entityId);
        } else if (item.entityType === 'classificationRule') {
          const list = await this.getLocalRules();
          data = list.find(r => r.id === item.entityId);
        }

        if (data) {
          // Merge remote data with merge: true
          await setDoc(ref, { ...data }, { merge: true });
        }
      }

      await this.remove(item.id);
    }
  }

  async pullFromRemote(uid: string): Promise<void> {
    const key = await getUserEncryptionKey(uid);
    // Transactions
    const txCol = collection(firestoreDb, 'users', uid, 'transactions');
    const txSnap = await getDocs(txCol);
    for (const docSnap of txSnap.docs) {
      const data = docSnap.data();
      if (data.encryptedPayload) {
        try {
          const decrypted = decryptData(data.encryptedPayload, key);
          const remote: Transaction = {
            id: data.id,
            month: data.month,
            date: decrypted.date,
            value: decrypted.value,
            description: decrypted.description,
            categoryId: decrypted.categoryId,
            categoryName: decrypted.categoryName,
            status: decrypted.status,
            type: decrypted.type,
            isInvestment: decrypted.isInvestment,
            updatedAt: data.updatedAt,
            synced: true,
          };
          await this.saveTransactionLocally({ ...remote, synced: true });
        } catch (err) {
          console.error(`Failed to decrypt transaction ${data.id}:`, err);
        }
      } else {
        // Fallback for unencrypted historical transactions
        const remote = data as Transaction;
        await this.saveTransactionLocally({ ...remote, synced: true });
      }
    }

    // Categories
    const catCol = collection(firestoreDb, 'users', uid, 'categories');
    const catSnap = await getDocs(catCol);
    for (const docSnap of catSnap.docs) {
      const remote = docSnap.data() as Category;
      if (remote.type === 'user') {
        await this.saveCategoryLocally({ ...remote, synced: true });
      }
    }

    // Rules
    const rulesCol = collection(firestoreDb, 'users', uid, 'classificationRules');
    const rulesSnap = await getDocs(rulesCol);
    for (const docSnap of rulesSnap.docs) {
      const remote = docSnap.data() as ClassificationRule;
      await this.saveRuleLocally({ ...remote, synced: true });
    }
  }
}
