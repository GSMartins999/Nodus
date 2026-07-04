// ─── Transaction ────────────────────────────────────────────────────────────

export type TransactionStatus = 'classified' | 'pending_review';
export type TransactionType = 'expense' | 'income' | 'investment';

export interface Transaction {
  id: string; // UUID from Nubank CSV (Identificador)
  date: string; // ISO date string
  value: number; // negative = expense, positive = income
  description: string;
  categoryId: string;
  categoryName: string;
  status: TransactionStatus;
  type: TransactionType;
  isInvestment: boolean;
  month: string; // 'YYYY-MM'
  updatedAt: string; // ISO timestamp
  synced: boolean;
}

// ─── Category ────────────────────────────────────────────────────────────────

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

// ─── Classification Rule ─────────────────────────────────────────────────────

export interface ClassificationRule {
  id: string;
  recipientName: string; // name of Pix recipient
  categoryId: string;
  categoryName: string;
  createdAt: string;
  updatedAt: string;
  synced: boolean;
}

// ─── Imported Month ──────────────────────────────────────────────────────────

export interface ImportedMonth {
  month: string; // 'YYYY-MM'
  fileName: string;
  importedAt: string;
  transactionCount: number;
}

// ─── Sync Queue ──────────────────────────────────────────────────────────────

export type SyncOperation = 'upsert' | 'delete';
export type SyncEntityType = 'transaction' | 'category' | 'classificationRule';

export interface SyncQueueItem {
  id: string;
  entityType: SyncEntityType;
  entityId: string;
  operation: SyncOperation;
  createdAt: string;
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  color: string;
  total: number;
  percentage: number;
  count: number;
}

export interface MonthSummary {
  month: string;
  totalExpenses: number;
  totalIncome: number;
  balance: number;
  totalInvested: number;
  totalRedeemed: number;
  investmentBalance: number;
  pendingReviewCount: number;
  categorySummaries: CategorySummary[];
  topExpenses: Transaction[];
}

// ─── Navigation ──────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  TransactionDetail: { transactionId: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Transactions: undefined;
  Alerts: undefined;
  Import: undefined;
  Settings: undefined;
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  Categories: undefined;
  Rules: undefined;
  Account: undefined;
};

// ─── Nubank CSV Row ──────────────────────────────────────────────────────────

export interface NubankCSVRow {
  Data: string;
  Valor: string;
  Identificador: string;
  Descrição: string;
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
