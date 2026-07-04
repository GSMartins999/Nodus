import { ImportCSVUseCase } from './ImportCSVUseCase';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { ClassifyTransactionUseCase } from './ClassifyTransactionUseCase';
import { Transaction, ClassificationRule, ImportedMonth } from '../entities';

describe('ImportCSVUseCase', () => {
  let useCase: ImportCSVUseCase;
  let mockTransactionRepo: jest.Mocked<TransactionRepository>;
  let mockClassifier: jest.Mocked<ClassifyTransactionUseCase>;

  beforeEach(() => {
    mockTransactionRepo = {
      getById: jest.fn(),
      getByMonth: jest.fn(),
      getAllTransactions: jest.fn(),
      getPendingReview: jest.fn(),
      getPendingReviewCount: jest.fn(),
      upsertTransaction: jest.fn(),
      updateCategory: jest.fn(),
      deleteByMonth: jest.fn(),
      getRules: jest.fn().mockResolvedValue([]),
      getRuleByRecipient: jest.fn(),
      upsertRule: jest.fn(),
      updateRule: jest.fn(),
      deleteRule: jest.fn(),
      getImportedMonths: jest.fn(),
      isMonthImported: jest.fn(),
      upsertImportedMonth: jest.fn(),
    } as any;

    mockClassifier = {
      execute: jest.fn().mockReturnValue({
        categoryId: 'cat_alimentacao',
        categoryName: 'Alimentação',
        isInvestment: false,
        type: 'expense',
        status: 'classified',
      }),
    } as any;

    useCase = new ImportCSVUseCase(mockTransactionRepo, mockClassifier);
  });

  it('should throw an error if the CSV format is invalid', async () => {
    const invalidCSV = 'Header1,Header2\nValue1,Value2';
    await expect(useCase.execute(invalidCSV, 'extrato.csv')).rejects.toThrow('Formato de arquivo não reconhecido');
  });

  it('should throw duplicate error if the month is already imported and replace is not confirmed', async () => {
    const validCSV = 'Data,Valor,Identificador,Descrição\n01/04/2026,-24.20,tx-1,IFD*iFood';
    mockTransactionRepo.isMonthImported.mockResolvedValue(true);

    await expect(useCase.execute(validCSV, 'extrato.csv', false)).rejects.toThrow('Mês já importado');
  });

  it('should successfully import and classify transactions', async () => {
    const validCSV = 'Data,Valor,Identificador,Descrição\n01/04/2026,-24.20,tx-1,IFD*iFood';
    mockTransactionRepo.isMonthImported.mockResolvedValue(false);

    const result = await useCase.execute(validCSV, 'extrato.csv');

    expect(result.month).toBe('2026-04');
    expect(result.importedCount).toBe(1);
    expect(result.pendingReviewCount).toBe(0);

    expect(mockTransactionRepo.deleteByMonth).toHaveBeenCalledWith('2026-04');
    expect(mockTransactionRepo.upsertTransaction).toHaveBeenCalled();
    expect(mockTransactionRepo.upsertImportedMonth).toHaveBeenCalled();
  });
});
