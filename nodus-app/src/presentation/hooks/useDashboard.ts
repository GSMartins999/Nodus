import { useEffect, useState, useCallback } from 'react';
import { GetMonthlySummaryUseCase } from '@/domain/usecases/GetMonthlySummaryUseCase';
import { sqliteRepository } from '@/lib/database';
import { MonthSummary } from '@/domain/usecases/GetMonthlySummaryUseCase';

const getMonthlySummaryUseCase = new GetMonthlySummaryUseCase(
  sqliteRepository,
  sqliteRepository
);

export function useDashboard(month: string) {
  const [summary, setSummary] = useState<MonthSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    if (!month) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getMonthlySummaryUseCase.execute(month);
      setSummary(data);
    } catch (e: any) {
      setError(e?.message ?? 'Erro ao carregar resumo do mês.');
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return {
    summary,
    loading,
    error,
    refresh: fetchSummary,
  };
}
