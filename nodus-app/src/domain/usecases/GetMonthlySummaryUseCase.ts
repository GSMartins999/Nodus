import { TransactionRepository } from '../repositories/TransactionRepository';
import { CategoryRepository } from '../repositories/CategoryRepository';
import { Transaction, Category } from '../entities';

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

export class GetMonthlySummaryUseCase {
  constructor(
    private transactionRepo: TransactionRepository,
    private categoryRepo: CategoryRepository
  ) {}

  async execute(month: string): Promise<MonthSummary> {
    const [transactions, categories] = await Promise.all([
      this.transactionRepo.getByMonth(month),
      this.categoryRepo.getAllCategories(),
    ]);

    let totalExpenses = 0;
    let totalIncome = 0;
    let totalInvested = 0;
    let totalRedeemed = 0;
    let pendingReviewCount = 0;

    const categoryMap: Record<string, { total: number; count: number; color: string; name: string }> = {};

    for (const t of transactions) {
      if (t.isInvestment) {
        if (t.value < 0) {
          totalInvested += Math.abs(t.value);
        } else {
          totalRedeemed += t.value;
        }
        continue;
      }

      if (t.type === 'income') {
        totalIncome += t.value;
        continue;
      }

      if (t.status === 'pending_review') {
        pendingReviewCount++;
      }

      totalExpenses += Math.abs(t.value);

      const cat = categories.find((c: Category) => c.id === t.categoryId);
      if (!categoryMap[t.categoryId]) {
        categoryMap[t.categoryId] = {
          total: 0,
          count: 0,
          color: cat?.color ?? '#94A3B8',
          name: t.categoryName,
        };
      }
      categoryMap[t.categoryId].total += Math.abs(t.value);
      categoryMap[t.categoryId].count += 1;
    }

    const categorySummaries: CategorySummary[] = Object.entries(categoryMap)
      .map(([categoryId, data]) => ({
        categoryId,
        categoryName: data.name,
        color: data.color,
        total: data.total,
        count: data.count,
        percentage: totalExpenses > 0 ? (data.total / totalExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);

    const topExpenses = [...transactions]
      .filter(t => !t.isInvestment && t.type === 'expense' && t.value < 0)
      .sort((a, b) => a.value - b.value)
      .slice(0, 5);

    return {
      month,
      totalExpenses,
      totalIncome,
      balance: totalIncome - totalExpenses,
      totalInvested,
      totalRedeemed,
      investmentBalance: totalRedeemed - totalInvested,
      pendingReviewCount,
      categorySummaries,
      topExpenses,
    };
  }
}
