import { SyncQueueItem } from '../entities';

export interface SyncRepository {
  enqueue(item: SyncQueueItem): Promise<void>;
  getQueue(): Promise<SyncQueueItem[]>;
  remove(id: string): Promise<void>;
  
  // Firebase operations
  pushToRemote(uid: string, queue: SyncQueueItem[]): Promise<void>;
  pullFromRemote(uid: string): Promise<void>;
}
