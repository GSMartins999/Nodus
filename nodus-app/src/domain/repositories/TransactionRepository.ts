import { Transaction, ClassificationRule, ImportedMonth } from '../entities';

export interface TransactionRepository {
  getById(id: string): Promise<Transaction | null>;
  getByMonth(month: string): Promise<Transaction[]>;
  getAllTransactions(): Promise<Transaction[]>;
  getPendingReview(): Promise<Transaction[]>;
  getPendingReviewCount(): Promise<number>;
  upsertTransaction(transaction: Transaction): Promise<void>;
  updateCategory(id: string, categoryId: string, categoryName: string): Promise<void>;
  deleteByMonth(month: string): Promise<void>;
  
  // Classification Rules
  getRules(): Promise<ClassificationRule[]>;
  getRuleByRecipient(recipientName: string): Promise<ClassificationRule | null>;
  upsertRule(rule: ClassificationRule): Promise<void>;
  updateRule(id: string, categoryId: string, categoryName: string): Promise<void>;
  deleteRule(id: string): Promise<void>;
  
  // Imported Months
  getImportedMonths(): Promise<ImportedMonth[]>;
  isMonthImported(month: string): Promise<boolean>;
  upsertImportedMonth(entry: ImportedMonth): Promise<void>;
}
