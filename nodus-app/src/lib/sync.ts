import { FirebaseSyncRepository } from '@/data/repositories/FirebaseSyncRepository';
import {
  sqliteRepository,
  upsertTransaction,
  upsertCategory,
  upsertClassificationRule,
} from '@/lib/database';

type SyncStatus = 'idle' | 'syncing' | 'error' | 'done';
type SyncStatusListener = (status: SyncStatus) => void;

let statusListeners: SyncStatusListener[] = [];
let currentStatus: SyncStatus = 'idle';

function setStatus(status: SyncStatus) {
  currentStatus = status;
  statusListeners.forEach(fn => fn(status));
}

export function subscribeSyncStatus(listener: SyncStatusListener): () => void {
  statusListeners.push(listener);
  listener(currentStatus);
  return () => {
    statusListeners = statusListeners.filter(fn => fn !== listener);
  };
}

const syncRepository = new FirebaseSyncRepository(
  () => sqliteRepository.getAllTransactions(),
  () => sqliteRepository.getAllCategories(),
  () => sqliteRepository.getRules(),
  async (t) => { await upsertTransaction(t); },
  async (c) => { await upsertCategory(c); },
  async (r) => { await upsertRule(r); }
);

// Helper mapping to sqliteRepository due to circular dependency / naming
async function upsertRule(rule: any) {
  await sqliteRepository.upsertRule(rule);
}

export async function syncToFirebase(uid: string): Promise<void> {
  setStatus('syncing');
  try {
    const queue = await syncRepository.getQueue();
    await syncRepository.pushToRemote(uid, queue);
    setStatus('done');
    setTimeout(() => setStatus('idle'), 2000);
  } catch (error) {
    console.error('Sync error:', error);
    setStatus('error');
    setTimeout(() => setStatus('idle'), 3000);
  }
}

export async function syncFromFirebase(uid: string): Promise<void> {
  setStatus('syncing');
  try {
    await syncRepository.pullFromRemote(uid);
    setStatus('done');
    setTimeout(() => setStatus('idle'), 2000);
  } catch (error) {
    console.error('Pull sync error:', error);
    setStatus('error');
    setTimeout(() => setStatus('idle'), 3000);
  }
}
