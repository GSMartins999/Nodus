import Papa from 'papaparse';
import { TransactionRepository } from '../repositories/TransactionRepository';
import { ClassifyTransactionUseCase } from './ClassifyTransactionUseCase';
import { Transaction, NubankCSVRow, ImportedMonth } from '../entities';

export interface ImportResult {
  month: string;
  importedCount: number;
  pendingReviewCount: number;
}

export class ImportCSVUseCase {
  constructor(
    private transactionRepo: TransactionRepository,
    private classifier: ClassifyTransactionUseCase
  ) {}

  async execute(
    csvContent: string,
    fileName: string,
    confirmReplace: boolean = true
  ): Promise<ImportResult> {
    const parsed = Papa.parse<NubankCSVRow>(csvContent.trim(), {
      header: true,
      skipEmptyLines: true,
      delimiter: ',',
    });

    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      throw new Error('Não foi possível ler o arquivo CSV.');
    }

    const headers = parsed.meta.fields ?? [];
    const normalizedHeaders = headers.map(h => h.trim().replace(/^\uFEFF/, ''));

    const required = ['Data', 'Valor', 'Identificador', 'Descrição'];
    const missing = required.filter(col => !normalizedHeaders.includes(col));
    if (missing.length > 0) {
      throw new Error(`Formato de arquivo não reconhecido. Colunas esperadas: ${required.join(', ')}.`);
    }

    const rows = parsed.data
      .map(row => {
        const normalized: any = {};
        for (const key of Object.keys(row)) {
          normalized[key.trim().replace(/^\uFEFF/, '')] = (row as any)[key];
        }
        return normalized as NubankCSVRow;
      })
      .filter(row => row.Identificador && row.Data && row.Valor);

    if (rows.length === 0) {
      throw new Error('Nenhuma transação encontrada no arquivo.');
    }

    // Determine month from first row (Format: DD/MM/YYYY)
    const firstDate = rows[0].Data;
    const parts = firstDate.split('/');
    if (parts.length !== 3) {
      throw new Error('Data em formato inválido no CSV.');
    }
    const month = `${parts[2]}-${parts[1].padStart(2, '0')}`;

    // Check for duplicate months
    const alreadyImported = await this.transactionRepo.isMonthImported(month);
    if (alreadyImported && !confirmReplace) {
      throw new Error('Mês já importado');
    }

    // Delete existing transactions for this month
    await this.transactionRepo.deleteByMonth(month);

    // Get learned classification rules
    const rules = await this.transactionRepo.getRules();

    let pendingCount = 0;
    const nowStr = new Date().toISOString();

    for (const row of rows) {
      const classification = this.classifier.execute(row, rules);
      const value = parseFloat(row.Valor.replace(',', '.'));

      const transaction: Transaction = {
        id: row.Identificador,
        date: `${parts[2]}-${parts[1]}-${parts[0]}`, // convert to ISO date YYYY-MM-DD
        value,
        description: row['Descrição'] || row.Descrição || '',
        categoryId: classification.categoryId,
        categoryName: classification.categoryName,
        status: classification.status,
        type: classification.type,
        isInvestment: classification.isInvestment,
        month,
        updatedAt: nowStr,
        synced: false,
      };

      if (classification.status === 'pending_review') {
        pendingCount++;
      }

      await this.transactionRepo.upsertTransaction(transaction);
    }

    // Record imported month
    const importedMonth: ImportedMonth = {
      month,
      fileName,
      importedAt: nowStr,
      transactionCount: rows.length,
    };
    await this.transactionRepo.upsertImportedMonth(importedMonth);

    return {
      month,
      importedCount: rows.length,
      pendingReviewCount: pendingCount,
    };
  }
}
