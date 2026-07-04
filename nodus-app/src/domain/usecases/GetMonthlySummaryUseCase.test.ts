import { GetMonthlySummaryUseCase } from './GetMonthlySummaryUseCase';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { Transaction, Category } from '../entities';

describe('GetMonthlySummaryUseCase', () => {
  let useCase: GetMonthlySummaryUseCase;
  let mockTransactionRepo: jest.Mocked<TransactionRepository>;
  let mockCategoryRepo: jest.Mocked<CategoryRepository>;

  const mockCategories: Category[] = [
    { id: 'cat_alimentacao', name: 'Alimentação', type: 'system', color: '#F97316', icon: '🍽️', updatedAt: '', synced: true },
    { id: 'cat_transporte', name: 'Transporte', type: 'system', color: '#3B82F6', icon: '🚗', updatedAt: '', synced: true },
    { id: 'cat_investimentos', name: 'Investimentos', type: 'system', color: '#22C55E', icon: '📈', updatedAt: '', synced: true },
    { id: 'cat_outros', name: 'Outros', type: 'system', color: '#94A3B8', icon: '📦', updatedAt: '', synced: true },
  ];

  const mockTransactions: Transaction[] = [
    // Expense
    { id: '1', date: '2026-04-01', value: -50.00, description: 'iFood', categoryId: 'cat_alimentacao', categoryName: 'Alimentação', status: 'classified', type: 'expense', isInvestment: false, month: '2026-04', updatedAt: '', synced: true },
    // Expense pending review
    { id: '2', date: '2026-04-02', value: -20.00, description: 'Desconhecido', categoryId: 'cat_outros', categoryName: 'Outros', status: 'pending_review', type: 'expense', isInvestment: false, month: '2026-04', updatedAt: '', synced: true },
    // Income
    { id: '3', date: '2026-04-03', value: 1500.00, description: 'Salário', categoryId: 'cat_outros', categoryName: 'Outros', status: 'classified', type: 'income', isInvestment: false, month: '2026-04', updatedAt: '', synced: true },
    // Investment Application
    { id: '4', date: '2026-04-04', value: -200.00, description: 'Aplicação RDB', categoryId: 'cat_investimentos', categoryName: 'Investimentos', status: 'classified', type: 'investment', isInvestment: true, month: '2026-04', updatedAt: '', synced: true },
    // Investment Redemption
    { id: '5', date: '2026-04-05', value: 50.00, description: 'Resgate RDB', categoryId: 'cat_investimentos', categoryName: 'Investimentos', status: 'classified', type: 'investment', isInvestment: true, month: '2026-04', updatedAt: '', synced: true },
  ];

  beforeEach(() => {
    mockTransactionRepo = {
      getByMonth: jest.fn().mockResolvedValue(mockTransactions),
    } as any;

    mockCategoryRepo = {
      getAllCategories: jest.fn().mockResolvedValue(mockCategories),
    } as any;

    useCase = new GetMonthlySummaryUseCase(mockTransactionRepo, mockCategoryRepo);
  });

  it('should calculate correct totals', async () => {
    const summary = await useCase.execute('2026-04');

    expect(summary.totalExpenses).toBe(70.00); // 50.00 + 20.00
    expect(summary.totalIncome).toBe(1500.00);
    expect(summary.balance).toBe(1430.00); // 1500.00 - 70.00
    expect(summary.totalInvested).toBe(200.00);
    expect(summary.totalRedeemed).toBe(50.00);
    expect(summary.investmentBalance).toBe(-150.00);
    expect(summary.pendingReviewCount).toBe(1);
  });

  it('should calculate category percentages and totals for expenses', async () => {
    const summary = await useCase.execute('2026-04');

    const alimentacao = summary.categorySummaries.find(c => c.categoryId === 'cat_alimentacao');
    const outros = summary.categorySummaries.find(c => c.categoryId === 'cat_outros');

    expect(alimentacao?.total).toBe(50.00);
    expect(alimentacao?.percentage).toBeCloseTo(71.42, 1); // 50 / 70 * 100

    expect(outros?.total).toBe(20.00);
    expect(outros?.percentage).toBeCloseTo(28.57, 1); // 20 / 70 * 100
  });

  it('should return empty summary when no transactions exist', async () => {
    mockTransactionRepo.getByMonth.mockResolvedValue([]);
    const summary = await useCase.execute('2026-04');

    expect(summary.totalExpenses).toBe(0);
    expect(summary.totalIncome).toBe(0);
    expect(summary.categorySummaries).toHaveLength(0);
  });
});
