import { ClassifyTransactionUseCase, cleanEstablishmentName } from './ClassifyTransactionUseCase';
import { ClassificationRule, NubankCSVRow } from '../entities';

describe('ClassifyTransactionUseCase', () => {
  let useCase: ClassifyTransactionUseCase;
  let mockLearnedRules: ClassificationRule[];

  beforeEach(() => {
    useCase = new ClassifyTransactionUseCase();
    mockLearnedRules = [
      {
        id: 'rule_1',
        recipientName: 'Maria Eduarda English Teacher',
        categoryId: 'cat_educacao',
        categoryName: 'Educação',
        createdAt: '2026-07-03T12:00:00Z',
        updatedAt: '2026-07-03T12:00:00Z',
        synced: true,
      },
    ];
  });

  it('should classify system categories by pattern match (iFood -> Alimentação)', () => {
    const row: NubankCSVRow = {
      Data: '01/04/2026',
      Valor: '-24.20',
      Identificador: 'tx-1',
      Descrição: 'Compra no débito - IFD*IFOOD LUNCH',
    };

    const result = useCase.execute(row, []);
    expect(result.categoryId).toBe('cat_alimentacao');
    expect(result.categoryName).toBe('Alimentação');
    expect(result.status).toBe('classified');
    expect(result.isInvestment).toBe(false);
    expect(result.type).toBe('expense');
  });

  it('should identify investment application (Aplicação RDB -> Investimentos)', () => {
    const row: NubankCSVRow = {
      Data: '02/04/2026',
      Valor: '-500.00',
      Identificador: 'tx-2',
      Descrição: 'Aplicação RDB',
    };

    const result = useCase.execute(row, []);
    expect(result.categoryId).toBe('cat_investimentos');
    expect(result.categoryName).toBe('Investimentos');
    expect(result.isInvestment).toBe(true);
    expect(result.type).toBe('investment');
    expect(result.status).toBe('classified');
  });

  it('should classify positive values as income', () => {
    const row: NubankCSVRow = {
      Data: '03/04/2026',
      Valor: '1200.50',
      Identificador: 'tx-3',
      Descrição: 'Transferência recebida pelo Pix - João Silva',
    };

    const result = useCase.execute(row, []);
    expect(result.type).toBe('income');
    expect(result.categoryId).toBe('cat_outros');
    expect(result.status).toBe('classified');
  });

  it('should give priority to learned rules based on Pix recipient name', () => {
    const row: NubankCSVRow = {
      Data: '04/04/2026',
      Valor: '-150.00',
      Identificador: 'tx-4',
      Descrição: 'Transferência enviada pelo Pix - Maria Eduarda English Teacher - 123456 - BANCO',
    };

    const result = useCase.execute(row, mockLearnedRules);
    expect(result.categoryId).toBe('cat_educacao');
    expect(result.categoryName).toBe('Educação');
    expect(result.status).toBe('classified');
  });

  it('should return pending_review if no rule matches', () => {
    const row: NubankCSVRow = {
      Data: '05/04/2026',
      Valor: '-42.00',
      Identificador: 'tx-5',
      Descrição: 'Compra no débito - ESTABELECIMENTO DESCONHECIDO',
    };

    const result = useCase.execute(row, []);
    expect(result.status).toBe('pending_review');
    expect(result.categoryId).toBe('cat_outros');
  });

  describe('cleanEstablishmentName', () => {
    it('should clean raw credit card descriptions correctly', () => {
      expect(cleanEstablishmentName('PG *MERCADO LIVRE 15/06 SAO PAU')).toBe('MERCADO LIVRE');
      expect(cleanEstablishmentName('PAG*Supermercado BH')).toBe('SUPERMERCADO BH');
      expect(cleanEstablishmentName('ZIG *BAR DA VILA 4124')).toBe('BAR DA VILA');
      expect(cleanEstablishmentName('EBN *SPOTIFY PREMIUM')).toBe('SPOTIFY PREMIUM');
      expect(cleanEstablishmentName('COMPRA ELETRONICA IFOOD COM 1X3')).toBe('IFOOD COM');
    });
  });
});
