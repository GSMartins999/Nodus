import Papa from 'papaparse';
import { NubankCSVRow } from '@/types';

export interface ParseResult {
  rows: NubankCSVRow[];
  month: string; // 'YYYY-MM'
  error?: string;
}

/**
 * Expected Nubank CSV columns:
 * Data, Valor, Identificador, Descrição
 */
const REQUIRED_COLUMNS = ['Data', 'Valor', 'Identificador', 'Descrição'];

/**
 * Parses a Nubank CSV file content string and returns structured rows.
 */
export function parseNubankCSV(content: string): ParseResult {
  const result = Papa.parse<NubankCSVRow>(content.trim(), {
    header: true,
    skipEmptyLines: true,
    delimiter: ',',
  });

  if (result.errors.length > 0 && result.data.length === 0) {
    return { rows: [], month: '', error: 'Não foi possível ler o arquivo CSV.' };
  }

  // Validate columns
  const headers = result.meta.fields ?? [];
  const normalizedHeaders = headers.map((h: string) => h.trim());

  // Handle BOM character in first header
  const cleanedHeaders = normalizedHeaders.map((h: string) => h.replace(/^\uFEFF/, ''));

  const missingColumns = REQUIRED_COLUMNS.filter(col => !cleanedHeaders.includes(col));
  if (missingColumns.length > 0) {
    return {
      rows: [],
      month: '',
      error: `Formato de arquivo não reconhecido. Colunas esperadas: ${REQUIRED_COLUMNS.join(', ')}. Este arquivo parece não ser um extrato do Nubank.`,
    };
  }

  const rows = result.data
    .map((row: any) => {
      // Normalize keys (remove BOM if present)
      const normalized: any = {};
      for (const key of Object.keys(row)) {
        normalized[key.replace(/^\uFEFF/, '').trim()] = (row as any)[key];
      }
      return normalized as NubankCSVRow;
    })
    .filter((row: NubankCSVRow) => row.Identificador && row.Data && row.Valor); // skip empty/malformed rows

  if (rows.length === 0) {
    return { rows: [], month: '', error: 'Nenhuma transação encontrada no arquivo.' };
  }

  // Determine month from first row date (DD/MM/YYYY)
  const firstDate = rows[0].Data;
  const month = extractMonthFromDate(firstDate);

  return { rows, month };
}

/**
 * Extracts 'YYYY-MM' from a date string in DD/MM/YYYY format.
 */
export function extractMonthFromDate(dateStr: string): string {
  const parts = dateStr.split('/');
  if (parts.length !== 3) return '';
  const [, month, year] = parts;
  return `${year}-${month.padStart(2, '0')}`;
}

/**
 * Formats a month string 'YYYY-MM' to a display label like 'Abril/2026'.
 */
export function formatMonthLabel(month: string): string {
  const [year, monthNum] = month.split('-');
  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];
  const idx = parseInt(monthNum, 10) - 1;
  return `${months[idx]}/${year}`;
}
