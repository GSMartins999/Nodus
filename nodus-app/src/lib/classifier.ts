import { ClassifyTransactionUseCase, cleanEstablishmentName } from '@/domain/usecases/ClassifyTransactionUseCase';
import { NubankCSVRow, ClassificationRule, Transaction } from '@/domain/entities';

const classifierUseCase = new ClassifyTransactionUseCase();

export function extractPixRecipientName(description: string): string {
  return classifierUseCase.extractRecipientName(description);
}

export { cleanEstablishmentName };

export function classifyTransaction(row: NubankCSVRow, learnedRules: ClassificationRule[]) {
  return classifierUseCase.execute(row, learnedRules);
}

export function buildTransaction(row: NubankCSVRow, learnedRules: ClassificationRule[]): Transaction {
  const result = classifierUseCase.execute(row, learnedRules);
  const [day, month, year] = row.Data.split('/');
  const isoDate = `${year}-${month}-${day}`;
  const monthKey = `${year}-${month}`;
  const value = parseFloat(row.Valor.replace(',', '.'));

  return {
    id: row.Identificador,
    date: isoDate,
    value,
    description: row['Descrição'] || row.Descrição || '',
    categoryId: result.categoryId,
    categoryName: result.categoryName,
    status: result.status,
    type: result.type,
    isInvestment: result.isInvestment,
    month: monthKey,
    updatedAt: new Date().toISOString(),
    synced: false,
  };
}
