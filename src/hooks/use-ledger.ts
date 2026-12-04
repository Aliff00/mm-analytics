import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/storage/db';
import { getCurrentYearMonth } from '@/core/utils/dates';
import { calculateCashFlow } from '@/analytics/cash-flow';
import { calculateBurnRateVelocity } from '@/analytics/burn-rate';
import { buildTrajectorySeries } from '@/analytics/trajectory';
import { buildCategoryTree } from '@/analytics/category-tree';

export function useLedger() {
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentYearMonth());
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [isAllTime, setIsAllTime] = useState<boolean>(false);

  // Query all transactions from Dexie (reactive)
  const allTransactions = useLiveQuery(
    () => db.transactions.orderBy('timestamp').reverse().toArray(),
    []
  ) ?? [];

  // Query all budgets
  const allBudgets = useLiveQuery(
    () => db.budgets.toArray(),
    []
  ) ?? [];

  // Extract distinct available months & years from transactions
  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    for (const t of allTransactions) {
      set.add(`${t.year}-${String(t.month).padStart(2, '0')}`);
    }
    set.add(getCurrentYearMonth());
    return Array.from(set).sort().reverse();
  }, [allTransactions]);

  const availableYears = useMemo(() => {
    const set = new Set<number>();
    for (const t of allTransactions) {
      set.add(t.year);
    }
    set.add(new Date().getFullYear());
    return Array.from(set).sort((a, b) => b - a);
  }, [allTransactions]);

  const activeMonth = useMemo(() => {
    if (availableMonths.includes(selectedMonth)) {
      return selectedMonth;
    }
    return availableMonths[0] || getCurrentYearMonth();
  }, [selectedMonth, availableMonths]);

  const isCustomRange = Boolean(dateFrom || dateTo);

  const monthsWithData = useMemo(() => {
    const set = new Set<string>();
    for (const t of allTransactions) {
      set.add(`${t.year}-${String(t.month).padStart(2, '0')}`);
    }
    return set;
  }, [allTransactions]);

  // Filter transactions for active month, custom From/To range, or All Time
  const monthTransactions = useMemo(() => {
    if (isAllTime) {
      return allTransactions;
    }

    if (isCustomRange) {
      return allTransactions.filter(t => {
        if (dateFrom && t.date < dateFrom) return false;
        if (dateTo && t.date > dateTo) return false;
        return true;
      });
    }

    const [yearStr, monthStr] = activeMonth.split('-');
    const y = parseInt(yearStr, 10);
    const m = parseInt(monthStr, 10);
    return allTransactions.filter(t => t.year === y && t.month === m);
  }, [allTransactions, activeMonth, isAllTime, isCustomRange, dateFrom, dateTo]);

  // Budget for the active month
  const activeBudget = useMemo(() => {
    const found = allBudgets.find(b => b.yearMonth === activeMonth);
    return found || {
      yearMonth: activeMonth,
      totalBudgetLimit: 4000,
      savingsGoalTarget: 30,
    };
  }, [allBudgets, activeMonth]);

  // Analytics Computations
  const cashFlow = useMemo(() => {
    return calculateCashFlow(monthTransactions);
  }, [monthTransactions]);

  const targetYearMonth = useMemo(() => {
    if (isCustomRange && dateTo) return dateTo.slice(0, 7);
    if (isCustomRange && dateFrom) return dateFrom.slice(0, 7);
    return activeMonth;
  }, [isCustomRange, dateFrom, dateTo, activeMonth]);

  const burnRate = useMemo(() => {
    return calculateBurnRateVelocity(
      monthTransactions,
      targetYearMonth,
      activeBudget.totalBudgetLimit
    );
  }, [monthTransactions, targetYearMonth, activeBudget.totalBudgetLimit]);

  const pastTransactions = useMemo(() => {
    if (isAllTime) return [];
    if (isCustomRange) {
      if (!dateFrom) return [];
      return allTransactions.filter(t => t.date < dateFrom);
    }
    return allTransactions.filter(t => {
      const ym = `${t.year}-${String(t.month).padStart(2, '0')}`;
      return ym < activeMonth;
    });
  }, [allTransactions, activeMonth, isAllTime, isCustomRange, dateFrom]);

  const trajectory = useMemo(() => {
    return buildTrajectorySeries(
      monthTransactions,
      targetYearMonth,
      activeBudget.totalBudgetLimit,
      pastTransactions
    );
  }, [monthTransactions, targetYearMonth, activeBudget.totalBudgetLimit, pastTransactions]);

  const carriedForward = useMemo(() => {
    let net = 0;
    for (const t of pastTransactions) {
      if (t.isTransfer) continue;
      if (t.type === 'income') net += t.amount;
      else if (t.type === 'expense') net -= t.amount;
    }
    const endingBalance = net + cashFlow.netCashFlow;
    return {
      previousBalance: parseFloat(net.toFixed(2)),
      endingBalance: parseFloat(endingBalance.toFixed(2)),
      hasPriorMonths: pastTransactions.length > 0,
    };
  }, [pastTransactions, cashFlow.netCashFlow]);

  const categoryTree = useMemo(() => {
    return buildCategoryTree(monthTransactions, 'expense');
  }, [monthTransactions]);

  const setMonthlyBudget = async (limit: number, savingsTarget?: number) => {
    await db.budgets.put({
      yearMonth: activeMonth,
      totalBudgetLimit: limit,
      savingsGoalTarget: savingsTarget,
    });
  };

  return {
    allTransactions,
    monthTransactions,
    availableMonths,
    availableYears,
    monthsWithData,
    activeMonth,
    setActiveMonth: setSelectedMonth,
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,
    isAllTime,
    setIsAllTime,
    isCustomRange,
    activeBudget,
    setMonthlyBudget,
    cashFlow,
    burnRate,
    carriedForward,
    trajectory,
    categoryTree,
    isEmpty: allTransactions.length === 0,
  };
}
