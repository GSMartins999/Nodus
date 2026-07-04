export type TransactionStatus = 'classified' | 'pending_review';
export type TransactionType = 'expense' | 'income' | 'investment';

export interface Transaction {
  id: string; // Identificador UUID
  date: string; // ISO date string (YYYY-MM-DD)
  value: number; // negativo para saídas, positivo para entradas
  description: string;
  categoryId: string;
  categoryName: string;
  status: TransactionStatus;
  type: TransactionType;
  isInvestment: boolean;
  month: string; // YYYY-MM
  updatedAt: string;
  synced: boolean;
}

export type CategoryType = 'system' | 'user';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  color: string;
  icon: string;
  updatedAt: string;
  synced: boolean;
}

export interface ClassificationRule {
  id: string;
  recipientName: string;
  categoryId: string;
  categoryName: string;
  createdAt: string;
  updatedAt: string;
  synced: boolean;
}

export interface ImportedMonth {
  month: string;
  fileName: string;
  importedAt: string;
  transactionCount: number;
}

export interface SyncQueueItem {
  id: string;
  entityType: 'transaction' | 'category' | 'classificationRule';
  entityId: string;
  operation: 'upsert' | 'delete';
  createdAt: string;
}

export interface NubankCSVRow {
  Data: string;
  Valor: string;
  Identificador: string;
  Descrição: string;
}
