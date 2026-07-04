import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { cacheDirectory, writeAsStringAsync } from 'expo-file-system/legacy';
import { MonthSummary, Transaction } from '@/types';
import { formatMonthLabel } from '@/lib/nubank-parser';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(value));
}

function buildPieChartSVG(summaries: MonthSummary['categorySummaries']): string {
  if (summaries.length === 0) return '';

  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const r = 80;

  let cumAngle = -Math.PI / 2;
  let slices = '';

  summaries.forEach(cat => {
    const angle = (cat.percentage / 100) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(cumAngle);
    const y1 = cy + r * Math.sin(cumAngle);
    const x2 = cx + r * Math.cos(cumAngle + angle);
    const y2 = cy + r * Math.sin(cumAngle + angle);
    const largeArc = angle > Math.PI ? 1 : 0;

    slices += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${cat.color}" stroke="white" stroke-width="2"/>`;
    cumAngle += angle;
  });

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${slices}</svg>`;
}

export async function generateAndSharePDF(summary: MonthSummary, transactions: Transaction[]): Promise<void> {
  const monthLabel = formatMonthLabel(summary.month);
  const chart = buildPieChartSVG(summary.categorySummaries);

  const pendingTransactions = transactions.filter(t => t.status === 'pending_review');
  const classifiedTransactions = transactions.filter(t => t.status === 'classified' && !t.isInvestment && t.type === 'expense');
  const investmentTransactions = transactions.filter(t => t.isInvestment);

  const categoryRows = summary.categorySummaries
    .map(cat => `
      <tr>
        <td><span style="background:${cat.color};width:12px;height:12px;display:inline-block;border-radius:50%;margin-right:6px"></span>${cat.categoryName}</td>
        <td style="text-align:right">${cat.count} transações</td>
        <td style="text-align:right;color:#EF4444">${formatCurrency(cat.total)}</td>
        <td style="text-align:right">${cat.percentage.toFixed(1)}%</td>
      </tr>`)
    .join('');

  const transactionRows = classifiedTransactions
    .slice(0, 100) // limit for PDF size
    .map(t => `
      <tr>
        <td>${t.date.split('-').reverse().join('/')}</td>
        <td style="font-size:11px">${t.description.substring(0, 60)}</td>
        <td>${t.categoryName}</td>
        <td style="text-align:right;color:#EF4444">${formatCurrency(t.value)}</td>
      </tr>`)
    .join('');

  const pendingRows = pendingTransactions
    .map(t => `
      <tr>
        <td>${t.date.split('-').reverse().join('/')}</td>
        <td style="font-size:11px">${t.description.substring(0, 60)}</td>
        <td style="text-align:right;color:#F59E0B">${formatCurrency(t.value)}</td>
      </tr>`)
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Helvetica Neue', sans-serif; color: #1e293b; padding: 24px; font-size: 12px; }
        h1 { font-size: 22px; color: #6366f1; margin-bottom: 4px; }
        h2 { font-size: 14px; color: #64748b; margin: 16px 0 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
        .card { background: #f8fafc; border-radius: 8px; padding: 12px; text-align: center; border: 1px solid #e2e8f0; }
        .card-label { font-size: 10px; color: #64748b; margin-bottom: 4px; }
        .card-value { font-size: 16px; font-weight: bold; }
        .card-value.expense { color: #EF4444; }
        .card-value.income { color: #22C55E; }
        .card-value.balance { color: #6366f1; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th { background: #f1f5f9; padding: 6px 8px; text-align: left; font-size: 11px; color: #64748b; }
        td { padding: 5px 8px; border-bottom: 1px solid #f1f5f9; }
        .warning { background: #FEF3C7; border: 1px solid #F59E0B; border-radius: 6px; padding: 8px 12px; margin-bottom: 12px; color: #92400E; font-size: 11px; }
        .footer { margin-top: 24px; text-align: center; color: #94a3b8; font-size: 10px; }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>Nodus</h1>
          <p style="color:#64748b">Relatório Financeiro — ${monthLabel}</p>
        </div>
        <p style="color:#94a3b8;font-size:10px">Gerado em ${new Date().toLocaleDateString('pt-BR')}</p>
      </div>

      ${pendingTransactions.length > 0 ? `<div class="warning">⚠️ Este relatório contém ${pendingTransactions.length} transação(ões) não classificada(s). Os totais podem não estar completos.</div>` : ''}

      <table style="width:100%; border:none; margin-bottom:20px;">
        <tr style="border:none;">
          <td style="width:33%; border:none; padding:0 6px 0 0;">
            <div class="card"><div class="card-label">Total Gasto</div><div class="card-value expense">${formatCurrency(summary.totalExpenses)}</div></div>
          </td>
          <td style="width:33%; border:none; padding:0 6px;">
            <div class="card"><div class="card-label">Total Recebido</div><div class="card-value income">${formatCurrency(summary.totalIncome)}</div></div>
          </td>
          <td style="width:33%; border:none; padding:0 0 0 6px;">
            <div class="card"><div class="card-label">Saldo do Mês</div><div class="card-value balance">${formatCurrency(summary.balance)}</div></div>
          </td>
        </tr>
      </table>

      ${summary.categorySummaries.length > 0 ? `
      <table style="width:100%; border:none; margin-bottom:20px;">
        <tr style="border:none;">
          <td style="width:200px; border:none; vertical-align:top; padding-right:24px;">
            <div>${chart}</div>
          </td>
          <td style="border:none; vertical-align:top;">
            <h2>Por Categoria</h2>
            <table style="margin-bottom:0;">
              <thead><tr><th>Categoria</th><th>Qtd</th><th>Total</th><th>%</th></tr></thead>
              <tbody>${categoryRows}</tbody>
            </table>
          </td>
        </tr>
      </table>` : ''}

      ${investmentTransactions.length > 0 ? `
      <h2>Investimentos</h2>
      <table style="width:100%; border:none; margin-bottom:20px;">
        <tr style="border:none;">
          <td style="width:33%; border:none; padding:0 6px 0 0;">
            <div class="card"><div class="card-label">Aplicado</div><div class="card-value expense">${formatCurrency(summary.totalInvested)}</div></div>
          </td>
          <td style="width:33%; border:none; padding:0 6px;">
            <div class="card"><div class="card-label">Resgatado</div><div class="card-value income">${formatCurrency(summary.totalRedeemed)}</div></div>
          </td>
          <td style="width:33%; border:none; padding:0 0 0 6px;">
            <div class="card"><div class="card-label">Saldo Invest.</div><div class="card-value balance">${formatCurrency(summary.investmentBalance)}</div></div>
          </td>
        </tr>
      </table>` : ''}

      <h2>Transações (${classifiedTransactions.length})</h2>
      <table>
        <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Valor</th></tr></thead>
        <tbody>${transactionRows}</tbody>
      </table>

      ${pendingTransactions.length > 0 ? `
      <h2>⚠️ Transações Não Classificadas (${pendingTransactions.length})</h2>
      <table>
        <thead><tr><th>Data</th><th>Descrição</th><th>Valor</th></tr></thead>
        <tbody>${pendingRows}</tbody>
      </table>` : ''}

      <div class="footer">Nodus — Relatório gerado automaticamente • ${new Date().toLocaleString('pt-BR')}</div>
    </body>
    </html>
  `;

  const { base64 } = await Print.printToFileAsync({ html, base64: true });
  if (!base64) {
    throw new Error('Falha ao gerar o conteúdo do PDF.');
  }

  // Write base64 string to a file under app's cache directory (which is 100% whitelisted in FileProvider)
  const pdfFilename = `relatorio_nodus.pdf`;
  const destinationUri = `${cacheDirectory}${pdfFilename}`;
  
  await writeAsStringAsync(destinationUri, base64, {
    encoding: 'base64',
  });

  const isShareable = await Sharing.isAvailableAsync();
  if (!isShareable) {
    throw new Error('O compartilhamento de arquivos não está disponível neste aparelho.');
  }

  await Sharing.shareAsync(destinationUri, { mimeType: 'application/pdf', dialogTitle: `Relatório ${monthLabel}` });
}
