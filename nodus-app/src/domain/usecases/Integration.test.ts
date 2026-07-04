import fs from 'fs';
import path from 'path';
import { ImportCSVUseCase } from './ImportCSVUseCase';
import { ClassifyTransactionUseCase } from './ClassifyTransactionUseCase';
import { GetMonthlySummaryUseCase } from './GetMonthlySummaryUseCase';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { Transaction, Category, ClassificationRule, ImportedMonth } from '../entities';

// ─── Simple In-Memory implementation of Repositories for integration testing ───
class InMemoryRepository implements TransactionRepository, CategoryRepository {
  public transactions: Transaction[] = [];
  public categories: Category[] = [
    { id: 'cat_alimentacao',   name: 'Alimentação',       type: 'system', color: '#F97316', icon: '🍽️', updatedAt: '', synced: true },
    { id: 'cat_transporte',    name: 'Transporte',         type: 'system', color: '#3B82F6', icon: '🚗', updatedAt: '', synced: true },
    { id: 'cat_moradia',       name: 'Moradia',            type: 'system', color: '#8B5CF6', icon: '🏠', updatedAt: '', synced: true },
    { id: 'cat_contas',        name: 'Contas',             type: 'system', color: '#06B6D4', icon: '📄', updatedAt: '', synced: true },
    { id: 'cat_lazer',         name: 'Lazer',              type: 'system', color: '#EC4899', icon: '🎮', updatedAt: '', synced: true },
    { id: 'cat_saude',         name: 'Saúde',              type: 'system', color: '#10B981', icon: '❤️', updatedAt: '', synced: true },
    { id: 'cat_educacao',      name: 'Educação',           type: 'system', color: '#F59E0B', icon: '📚', updatedAt: '', synced: true },
    { id: 'cat_compras',       name: 'Compras/Shopping',   type: 'system', color: '#EF4444', icon: '🛍️', updatedAt: '', synced: true },
    { id: 'cat_pessoal',       name: 'Pessoal/Beleza',     type: 'system', color: '#D946EF', icon: '💇', updatedAt: '', synced: true },
    { id: 'cat_fatura',        name: 'Fatura Cartão',      type: 'system', color: '#64748B', icon: '💳', updatedAt: '', synced: true },
    { id: 'cat_investimentos', name: 'Investimentos',      type: 'system', color: '#22C55E', icon: '📈', updatedAt: '', synced: true },
    { id: 'cat_outros',        name: 'Outros',             type: 'system', color: '#94A3B8', icon: '📦', updatedAt: '', synced: true },
  ];
  public rules: ClassificationRule[] = [];
  public imports: ImportedMonth[] = [];

  async getById(id: string) { return this.transactions.find(t => t.id === id) ?? null; }
  async getByMonth(month: string) { return this.transactions.filter(t => t.month === month); }
  async getAllTransactions() { return this.transactions; }
  async getPendingReview() { return this.transactions.filter(t => t.status === 'pending_review'); }
  async getPendingReviewCount() { return this.transactions.filter(t => t.status === 'pending_review').length; }
  async upsertTransaction(t: Transaction) {
    const idx = this.transactions.findIndex(item => item.id === t.id);
    if (idx >= 0) this.transactions[idx] = t;
    else this.transactions.push(t);
  }
  async updateCategory(id: string, categoryId: string, categoryName: string) {
    const t = this.transactions.find(item => item.id === id);
    if (t) {
      t.categoryId = categoryId;
      t.categoryName = categoryName;
      t.status = 'classified';
    }
  }
  async deleteByMonth(month: string) {
    this.transactions = this.transactions.filter(t => t.month !== month);
  }
  async getRules() { return this.rules; }
  async getRuleByRecipient(name: string) { return this.rules.find(r => r.recipientName === name) ?? null; }
  async upsertRule(r: ClassificationRule) { this.rules.push(r); }
  async updateRule(id: string, catId: string, catName: string) {
    const r = this.rules.find(item => item.id === id);
    if (r) { r.categoryId = catId; r.categoryName = catName; }
  }
  async deleteRule(id: string) { this.rules = this.rules.filter(r => r.id !== id); }
  async getImportedMonths() { return this.imports; }
  async isMonthImported(month: string) { return this.imports.some(i => i.month === month); }
  async upsertImportedMonth(entry: ImportedMonth) { this.imports.push(entry); }
  
  async getAllCategories() { return this.categories; }
  async upsertCategory(c: Category) { this.categories.push(c); }
  async deleteCategory(id: string) { this.categories = this.categories.filter(c => c.id !== id); }
}

describe('Integration: Real statement files parsing and classification', () => {
  let repository: InMemoryRepository;
  let classifier: ClassifyTransactionUseCase;
  let importUseCase: ImportCSVUseCase;
  let summaryUseCase: GetMonthlySummaryUseCase;

  beforeEach(() => {
    repository = new InMemoryRepository();
    classifier = new ClassifyTransactionUseCase();
    importUseCase = new ImportCSVUseCase(repository, classifier);
    summaryUseCase = new GetMonthlySummaryUseCase(repository, repository);
  });

  const getCsvPath = (filename: string) => path.join(__dirname, '../../../../exemplo', filename);

  it('should successfully parse and calculate summary for April 2026 (Abril)', async () => {
    const filepath = getCsvPath('NU_317054422_01ABR2026_30ABR2026.csv');
    const content = fs.readFileSync(filepath, 'utf-8');

    const importRes = await importUseCase.execute(content, 'NU_317054422_01ABR2026_30ABR2026.csv');
    expect(importRes.month).toBe('2026-04');
    expect(importRes.importedCount).toBeGreaterThan(0);

    const summary = await summaryUseCase.execute('2026-04');
    expect(summary.totalExpenses).toBeGreaterThan(0);
    expect(summary.totalIncome).toBeGreaterThan(0);
    
    // Check that we successfully excluded RDB Resgate / Aplicação from expenses
    const rdbTxs = repository.transactions.filter(t => t.description.includes('RDB'));
    expect(rdbTxs.every(t => t.isInvestment)).toBe(true);
    expect(summary.totalInvested).toBeGreaterThan(0);
    expect(summary.totalRedeemed).toBeGreaterThan(0);
  });

  it('should successfully parse and calculate summary for May 2026 (Maio)', async () => {
    const filepath = getCsvPath('NU_317054422_01MAI2026_31MAI2026.csv');
    const content = fs.readFileSync(filepath, 'utf-8');

    const importRes = await importUseCase.execute(content, 'NU_317054422_01MAI2026_31MAI2026.csv');
    expect(importRes.month).toBe('2026-05');

    const summary = await summaryUseCase.execute('2026-05');
    expect(summary.totalExpenses).toBeGreaterThan(0);
  });

  it('should successfully parse and calculate summary for June 2026 (Junho)', async () => {
    const filepath = getCsvPath('NU_317054422_01JUN2026_30JUN2026.csv');
    const content = fs.readFileSync(filepath, 'utf-8');

    const importRes = await importUseCase.execute(content, 'NU_317054422_01JUN2026_30JUN2026.csv');
    expect(importRes.month).toBe('2026-06');

    const summary = await summaryUseCase.execute('2026-06');
    expect(summary.totalExpenses).toBeGreaterThan(0);
  });
});
