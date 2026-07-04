import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Transaction } from '@/types';
import { formatMonthLabel } from '@/lib/nubank-parser';

function formatDate(isoDate: string): string {
  return isoDate.split('-').reverse().join('/');
}

function formatCurrency(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function exportAndShareCSV(transactions: Transaction[], month: string): Promise<void> {
  const monthLabel = formatMonthLabel(month);

  const headers = ['Data', 'Descrição', 'Valor', 'Categoria', 'Tipo', 'Status'];

  const typeLabel: Record<string, string> = {
    expense: 'Saída',
    income: 'Entrada',
    investment: 'Investimento',
  };

  const statusLabel: Record<string, string> = {
    classified: 'Classificado',
    pending_review: 'Pendente',
  };

  const rows = transactions.map(t => [
    formatDate(t.date),
    t.description,
    formatCurrency(t.value),
    t.categoryName,
    typeLabel[t.type] ?? t.type,
    statusLabel[t.status] ?? t.status,
  ]);

  const csvContent = [headers, ...rows]
    .map(row => row.map(escapeCSV).join(','))
    .join('\n');

  const bom = '\uFEFF'; // UTF-8 BOM for Excel compatibility
  const fileName = `nodus_${month}.csv`;
  const file = new FileSystem.File(FileSystem.Paths.cache, fileName);
  file.write(bom + csvContent);
  const filePath = file.uri;

  await Sharing.shareAsync(filePath, {
    mimeType: 'text/csv',
    dialogTitle: `Exportar ${monthLabel}`,
    UTI: 'public.comma-separated-values-text',
  });
}
