import { SQLiteRepository, initializeDatabase as initDb } from '@/data/repositories/SQLiteRepository';

export const initializeDatabase = initDb;

// Singleton instance of the repository
export const sqliteRepository = new SQLiteRepository();

// Re-export methods matching legacy API so we don't break existing presentations
export const getTransactionsByMonth = (m: string) => sqliteRepository.getByMonth(m);
export const getAllTransactions = () => sqliteRepository.getAllTransactions();
export const getPendingReviewTransactions = () => sqliteRepository.getPendingReview();
export const getPendingReviewCount = () => sqliteRepository.getPendingReviewCount();
export const getTransactionById = (id: string) => sqliteRepository.getById(id);
export const getCategories = () => sqliteRepository.getAllCategories();
export const getClassificationRules = () => sqliteRepository.getRules();
export const getImportedMonths = () => sqliteRepository.getImportedMonths();
export const isMonthImported = (m: string) => sqliteRepository.isMonthImported(m);

export const upsertTransaction = (t: any) => sqliteRepository.upsertTransaction(t);
export const updateTransactionCategory = (id: string, catId: string, catName: string) => sqliteRepository.updateCategory(id, catId, catName);
export const deleteTransactionsByMonth = (m: string) => sqliteRepository.deleteByMonth(m);

export const upsertCategory = (c: any) => sqliteRepository.upsertCategory(c);
export const deleteCategory = (id: string) => sqliteRepository.deleteCategory(id);

export const upsertClassificationRule = (r: any) => sqliteRepository.upsertRule(r);
export const updateClassificationRule = (id: string, catId: string, catName: string) => sqliteRepository.updateRule(id, catId, catName);
export const deleteClassificationRule = (id: string) => sqliteRepository.deleteRule(id);
export const upsertImportedMonth = (e: any) => sqliteRepository.upsertImportedMonth(e);
export const enqueueSyncItem = (item: any) => sqliteRepository.enqueue(item);
export const getMonthlyTrends = () => sqliteRepository.getMonthlyTrends();
