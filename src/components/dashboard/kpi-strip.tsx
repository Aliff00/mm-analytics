import React from 'react';
import { Card } from '@/components/ui/card';
import { CashFlowMetrics, BurnRateVelocity } from '@/core/types/analytics';
import { formatCurrency } from '@/core/utils/currency';
import { ArrowUpRight, ArrowDownRight, Wallet, Flame } from 'lucide-react';

export interface CarriedForwardMetrics {
  previousBalance: number;
  endingBalance: number;
  hasPriorMonths: boolean;
}

interface KpiStripProps {
  cashFlow: CashFlowMetrics;
  burnRate: BurnRateVelocity;
  carriedForward: CarriedForwardMetrics;
}

export function KpiStrip({ cashFlow, burnRate, carriedForward }: KpiStripProps) {
  const isPositiveCashFlow = cashFlow.netCashFlow >= 0;
  const isPositiveCarried = carriedForward.previousBalance >= 0;
  const isPositiveEnding = carriedForward.endingBalance >= 0;
  const dailyAverage = burnRate.currentDay > 0
    ? burnRate.actualSpendToDate / burnRate.currentDay
    : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. True Income */}
      <Card className="flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <span>True Income</span>
            <span className="p-1.5 rounded-md bg-emerald-950/70 text-emerald-400 border border-emerald-800/60">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-slate-100 mt-2">
            {formatCurrency(cashFlow.trueIncome)}
          </div>
        </div>
        <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-800/80">
          <span>Excludes internal transfers</span>
          {cashFlow.transferVolume > 0 && (
            <span className="text-slate-400 font-mono">
              🔄 {formatCurrency(cashFlow.transferVolume)}
            </span>
          )}
        </div>
      </Card>

      {/* 2. True Expenses */}
      <Card className="flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <span>True Expenses</span>
            <span className="p-1.5 rounded-md bg-rose-950/70 text-rose-400 border border-rose-800/60">
              <ArrowDownRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-slate-100 mt-2">
            {formatCurrency(cashFlow.trueExpenses)}
          </div>
        </div>
        <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-800/80">
          <span>
            Net:{' '}
            <span className={`font-mono font-medium ${isPositiveCashFlow ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatCurrency(cashFlow.netCashFlow)}
            </span>
          </span>
          <span className="font-mono text-slate-400">{cashFlow.transactionCount} items</span>
        </div>
      </Card>

      {/* 3. Carried Forward from Previous Months */}
      <Card className="flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <span>Carried Forward</span>
            <span className="p-1.5 rounded-md bg-indigo-950/70 text-indigo-400 border border-indigo-800/60">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div className={`text-2xl font-bold font-mono tracking-tight mt-2 ${isPositiveCarried ? 'text-slate-100' : 'text-rose-400'}`}>
            {formatCurrency(carriedForward.previousBalance)}
          </div>
        </div>
        <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-800/80">
          <span>
            {carriedForward.hasPriorMonths ? 'Remaining now:' : 'First month in ledger'}
          </span>
          <span className={`font-mono font-medium ${isPositiveEnding ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatCurrency(carriedForward.endingBalance)}
          </span>
        </div>
      </Card>

      {/* 4. Daily Burn & Month-End Projection */}
      <Card className="flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <span>Daily Burn (D{burnRate.currentDay}/{burnRate.daysInMonth})</span>
            <span className="p-1.5 rounded-md bg-amber-950/70 text-amber-400 border border-amber-800/60">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-bold font-mono tracking-tight text-slate-100 mt-2">
            {formatCurrency(dailyAverage)}
            <span className="text-xs font-normal text-slate-500 ml-1">/ day</span>
          </div>
        </div>
        <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-800/80">
          <span>Projected month-end</span>
          <span className="font-mono font-medium text-slate-300">
            {formatCurrency(burnRate.projectedMonthEndSpend)}
          </span>
        </div>
      </Card>
    </div>
  );
}
