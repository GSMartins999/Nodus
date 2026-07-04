import { useCallback, useEffect, useState } from 'react';
import {
  getCategories,
  getTransactionsByMonth,
  getAllTransactions,
  getPendingReviewTransactions,
  getPendingReviewCount,
  getClassificationRules,
  getImportedMonths,
  getMonthlyTrends,
} from '@/lib/database';
import { Category, ClassificationRule, ImportedMonth, Transaction } from '@/types';

// ─── useCategories ────────────────────────────────────────────────────────────

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getCategories();
    setCategories(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { categories, loading, refresh };
}

// ─── useTransactionsByMonth ───────────────────────────────────────────────────

export function useTransactionsByMonth(month: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!month) return;
    setLoading(true);
    const data = await getTransactionsByMonth(month);
    setTransactions(data);
    setLoading(false);
  }, [month]);

  useEffect(() => { refresh(); }, [refresh]);
  return { transactions, loading, refresh };
}

// ─── useAllTransactions ───────────────────────────────────────────────────────

export function useAllTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getAllTransactions();
    setTransactions(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { transactions, loading, refresh };
}

// ─── usePendingReview ─────────────────────────────────────────────────────────

export function usePendingReview() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [data, cnt] = await Promise.all([
      getPendingReviewTransactions(),
      getPendingReviewCount(),
    ]);
    setTransactions(data);
    setCount(cnt);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { transactions, count, loading, refresh };
}

// ─── useClassificationRules ───────────────────────────────────────────────────

export function useClassificationRules() {
  const [rules, setRules] = useState<ClassificationRule[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getClassificationRules();
    setRules(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { rules, loading, refresh };
}

// ─── useImportedMonths ────────────────────────────────────────────────────────

export function useImportedMonths() {
  const [months, setMonths] = useState<ImportedMonth[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getImportedMonths();
    setMonths(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { months, loading, refresh };
}

// ─── useMonthlyTrends ─────────────────────────────────────────────────────────

export function useMonthlyTrends() {
  const [trends, setTrends] = useState<{ month: string; totalExpenses: number; totalIncome: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getMonthlyTrends();
    setTrends(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { trends, loading, refresh };
}
