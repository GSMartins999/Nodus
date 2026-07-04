import * as SQLite from 'expo-sqlite';
import { TransactionRepository } from '@/domain/repositories/TransactionRepository';
import { CategoryRepository } from '@/domain/repositories/CategoryRepository';
import { Transaction, Category, ClassificationRule, ImportedMonth } from '@/domain/entities';

let db: SQLite.SQLiteDatabase | null = null;
let dbInitPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  if (dbInitPromise) return dbInitPromise;
  dbInitPromise = SQLite.openDatabaseAsync('nodus.db').then(database => {
    db = database;
    return database;
  });
  return dbInitPromise;
}

export const SYSTEM_CATEGORIES: Omit<Category, 'updatedAt' | 'synced'>[] = [
  { id: 'cat_alimentacao',   name: 'Alimentação',       type: 'system', color: '#F97316', icon: '🍽️' },
  { id: 'cat_transporte',    name: 'Transporte',         type: 'system', color: '#3B82F6', icon: '🚗' },
  { id: 'cat_moradia',       name: 'Moradia',            type: 'system', color: '#8B5CF6', icon: '🏠' },
  { id: 'cat_contas',        name: 'Contas',             type: 'system', color: '#06B6D4', icon: '📄' },
  { id: 'cat_lazer',         name: 'Lazer',              type: 'system', color: '#EC4899', icon: '🎮' },
  { id: 'cat_saude',         name: 'Saúde',              type: 'system', color: '#10B981', icon: '❤️' },
  { id: 'cat_educacao',      name: 'Educação',           type: 'system', color: '#F59E0B', icon: '📚' },
  { id: 'cat_compras',       name: 'Compras/Shopping',   type: 'system', color: '#EF4444', icon: '🛍️' },
  { id: 'cat_pessoal',       name: 'Pessoal/Beleza',     type: 'system', color: '#D946EF', icon: '💇' },
  { id: 'cat_fatura',        name: 'Fatura Cartão',      type: 'system', color: '#64748B', icon: '💳' },
  { id: 'cat_investimentos', name: 'Investimentos',      type: 'system', color: '#22C55E', icon: '📈' },
  { id: 'cat_outros',        name: 'Outros',             type: 'system', color: '#94A3B8', icon: '📦' },
];

export async function initializeDatabase(): Promise<void> {
  const database = await getDatabase();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'system',
      color TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT '📦',
      updated_at TEXT NOT NULL,
      synced INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      date TEXT NOT NULL,
      value REAL NOT NULL,
      description TEXT NOT NULL,
      category_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_review',
      type TEXT NOT NULL DEFAULT 'expense',
      is_investment INTEGER NOT NULL DEFAULT 0,
      month TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      synced INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS classification_rules (
      id TEXT PRIMARY KEY NOT NULL,
      recipient_name TEXT NOT NULL,
      category_id TEXT NOT NULL,
      category_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      synced INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS imported_months (
      month TEXT PRIMARY KEY NOT NULL,
      file_name TEXT NOT NULL,
      imported_at TEXT NOT NULL,
      transaction_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_month ON transactions(month);
    CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
    CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
    CREATE INDEX IF NOT EXISTS idx_sync_queue_created ON sync_queue(created_at);
  `);

  const now = new Date().toISOString();
  for (const cat of SYSTEM_CATEGORIES) {
    await database.runAsync(
      `INSERT OR IGNORE INTO categories (id, name, type, color, icon, updated_at, synced)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [cat.id, cat.name, cat.type, cat.color, cat.icon, now]
    );
  }
}

export class SQLiteRepository implements TransactionRepository, CategoryRepository {
  // ─── Categories ───────────────────────────────────────────────────────────
  
  async getAllCategories(): Promise<Category[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>('SELECT * FROM categories ORDER BY type DESC, name ASC');
    return rows.map(row => ({
      id: row.id,
      name: row.name,
      type: row.type as any,
      color: row.color,
      icon: row.icon,
      updatedAt: row.updated_at,
      synced: row.synced === 1,
    }));
  }



  async upsertCategory(category: Category): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT OR REPLACE INTO categories (id, name, type, color, icon, updated_at, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category.id, category.name, category.type, category.color, category.icon, category.updatedAt, category.synced ? 1 : 0]
    );
  }

  async deleteCategory(id: string): Promise<void> {
    const database = await getDatabase();
    // Move transactions to Outros
    await database.runAsync(
      `UPDATE transactions SET category_id = 'cat_outros', category_name = 'Outros', updated_at = ?, synced = 0 WHERE category_id = ?`,
      [new Date().toISOString(), id]
    );
    await database.runAsync('DELETE FROM categories WHERE id = ? AND type = ?', [id, 'user']);
  }

  // ─── Transactions ─────────────────────────────────────────────────────────

  async getById(id: string): Promise<Transaction | null> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<any>('SELECT * FROM transactions WHERE id = ?', [id]);
    return row ? this.mapRowToTransaction(row) : null;
  }

  async getByMonth(month: string): Promise<Transaction[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>('SELECT * FROM transactions WHERE month = ? ORDER BY date DESC', [month]);
    return rows.map(this.mapRowToTransaction);
  }

  async getAllTransactions(): Promise<Transaction[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>('SELECT * FROM transactions ORDER BY date DESC');
    return rows.map(this.mapRowToTransaction);
  }

  async getPendingReview(): Promise<Transaction[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>(`SELECT * FROM transactions WHERE status = 'pending_review' ORDER BY date DESC`);
    return rows.map(this.mapRowToTransaction);
  }

  async getPendingReviewCount(): Promise<number> {
    const database = await getDatabase();
    const result = await database.getFirstAsync<{ count: number }>(`SELECT COUNT(*) as count FROM transactions WHERE status = 'pending_review'`);
    return result?.count ?? 0;
  }

  async upsertTransaction(transaction: Transaction): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT OR REPLACE INTO transactions 
       (id, date, value, description, category_id, category_name, status, type, is_investment, month, updated_at, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        transaction.id,
        transaction.date,
        transaction.value,
        transaction.description,
        transaction.categoryId,
        transaction.categoryName,
        transaction.status,
        transaction.type,
        transaction.isInvestment ? 1 : 0,
        transaction.month,
        transaction.updatedAt,
        transaction.synced ? 1 : 0,
      ]
    );
  }

  async updateCategory(id: string, categoryId: string, categoryName: string): Promise<void> {
    const database = await getDatabase();
    const now = new Date().toISOString();
    await database.runAsync(
      `UPDATE transactions SET category_id = ?, category_name = ?, status = 'classified', updated_at = ?, synced = 0 WHERE id = ?`,
      [categoryId, categoryName, now, id]
    );
  }

  async deleteByMonth(month: string): Promise<void> {
    const database = await getDatabase();
    await database.runAsync('DELETE FROM transactions WHERE month = ?', [month]);
    await database.runAsync('DELETE FROM imported_months WHERE month = ?', [month]);
  }

  // ─── Sync Queue (SQLite storage) ───────────────────────────────────────────

  async enqueue(item: any): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT OR REPLACE INTO sync_queue (id, entity_type, entity_id, operation, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [item.id, item.entityType, item.entityId, item.operation, item.createdAt]
    );
  }

  async getQueue(): Promise<any[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>('SELECT * FROM sync_queue ORDER BY created_at ASC');
    return rows.map(r => ({
      id: r.id,
      entityType: r.entity_type,
      entityId: r.entity_id,
      operation: r.operation,
      createdAt: r.created_at,
    }));
  }

  async remove(id: string): Promise<void> {
    const database = await getDatabase();
    await database.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
  }

  // ─── Classification Rules ──────────────────────────────────────────────────

  async getRules(): Promise<ClassificationRule[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>('SELECT * FROM classification_rules ORDER BY recipient_name ASC');
    return rows.map(row => ({
      id: row.id,
      recipientName: row.recipient_name,
      categoryId: row.category_id,
      categoryName: row.category_name,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      synced: row.synced === 1,
    }));
  }

  async getRuleByRecipient(recipientName: string): Promise<ClassificationRule | null> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<any>('SELECT * FROM classification_rules WHERE LOWER(recipient_name) = LOWER(?)', [recipientName]);
    return row ? {
      id: row.id,
      recipientName: row.recipient_name,
      categoryId: row.category_id,
      categoryName: row.category_name,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      synced: row.synced === 1,
    } : null;
  }

  async upsertRule(rule: ClassificationRule): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT OR REPLACE INTO classification_rules (id, recipient_name, category_id, category_name, created_at, updated_at, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [rule.id, rule.recipientName, rule.categoryId, rule.categoryName, rule.createdAt, rule.updatedAt, rule.synced ? 1 : 0]
    );
  }

  async updateRule(id: string, categoryId: string, categoryName: string): Promise<void> {
    const database = await getDatabase();
    const now = new Date().toISOString();
    await database.runAsync(
      `UPDATE classification_rules SET category_id = ?, category_name = ?, updated_at = ?, synced = 0 WHERE id = ?`,
      [categoryId, categoryName, now, id]
    );
  }

  async deleteRule(id: string): Promise<void> {
    const database = await getDatabase();
    await database.runAsync('DELETE FROM classification_rules WHERE id = ?', [id]);
  }

  // ─── Imported Months ────────────────────────────────────────────────────────

  async getImportedMonths(): Promise<ImportedMonth[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>('SELECT * FROM imported_months ORDER BY month DESC');
    return rows.map(r => ({
      month: r.month,
      fileName: r.file_name,
      importedAt: r.imported_at,
      transactionCount: r.transaction_count,
    }));
  }

  async isMonthImported(month: string): Promise<boolean> {
    const database = await getDatabase();
    const row = await database.getFirstAsync<any>('SELECT month FROM imported_months WHERE month = ?', [month]);
    return row !== null;
  }

  async upsertImportedMonth(entry: ImportedMonth): Promise<void> {
    const database = await getDatabase();
    await database.runAsync(
      `INSERT OR REPLACE INTO imported_months (month, file_name, imported_at, transaction_count)
       VALUES (?, ?, ?, ?)`,
      [entry.month, entry.fileName, entry.importedAt, entry.transactionCount]
    );
  }

  async getMonthlyTrends(): Promise<{ month: string; totalExpenses: number; totalIncome: number }[]> {
    const database = await getDatabase();
    const rows = await database.getAllAsync<any>(
      `SELECT 
         month,
         SUM(CASE WHEN value < 0 AND is_investment = 0 THEN ABS(value) ELSE 0 END) as total_expenses,
         SUM(CASE WHEN value > 0 AND is_investment = 0 THEN value ELSE 0 END) as total_income
       FROM transactions
       GROUP BY month
       ORDER BY month ASC
       LIMIT 6`
    );
    return rows.map(r => ({
      month: r.month,
      totalExpenses: r.total_expenses || 0,
      totalIncome: r.total_income || 0,
    }));
  }

  // Helper
  private mapRowToTransaction(row: any): Transaction {
    return {
      id: row.id,
      date: row.date,
      value: row.value,
      description: row.description,
      categoryId: row.category_id,
      categoryName: row.category_name,
      status: row.status as any,
      type: row.type as any,
      isInvestment: row.is_investment === 1,
      month: row.month,
      updatedAt: row.updated_at,
      synced: row.synced === 1,
    };
  }
}
