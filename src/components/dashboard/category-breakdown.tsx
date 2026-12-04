import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { CategorySummary } from '@/core/types/analytics';
import { formatCurrency, formatCompactCurrency } from '@/core/utils/currency';
import { BarChart3, ArrowLeft, Layers, X } from 'lucide-react';

interface CategoryBreakdownProps {
  categories: CategorySummary[];
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  onSelectCategory: (category: string | null) => void;
  onSelectSubcategory: (category: string, subcategory: string | null) => void;
}

interface BarDatum {
  name: string;
  label: string;
  amount: number;
  percentage: number;
  count: number;
  valueLabel: string;
}

export function CategoryBreakdown({
  categories,
  selectedCategory,
  selectedSubcategory,
  onSelectCategory,
  onSelectSubcategory,
}: CategoryBreakdownProps) {
  const activeParent = useMemo(() => {
    if (!selectedCategory) return null;
    return categories.find((c) => c.category === selectedCategory) || null;
  }, [categories, selectedCategory]);

  const isDrilledDown = Boolean(activeParent);

  const chartData: BarDatum[] = useMemo(() => {
    if (activeParent) {
      return activeParent.subcategories.map((sub) => ({
        name: sub.name,
        label: sub.name.length > 18 ? `${sub.name.slice(0, 17)}…` : sub.name,
        amount: sub.amount,
        percentage: sub.percentage,
        count: sub.count,
        valueLabel: `${formatCompactCurrency(sub.amount)} (${sub.percentage}%)`,
      }));
    }

    return categories.map((cat) => {
      const prefix = cat.categoryEmoji ? `${cat.categoryEmoji} ` : '';
      const rawLabel = `${prefix}${cat.category}`;
      return {
        name: cat.category,
        label: rawLabel.length > 20 ? `${rawLabel.slice(0, 19)}…` : rawLabel,
        amount: cat.amount,
        percentage: cat.percentage,
        count: cat.count,
        valueLabel: `${formatCompactCurrency(cat.amount)} (${cat.percentage}%)`,
      };
    });
  }, [categories, activeParent]);

  const handleBarClick = (data: BarDatum) => {
    if (!data?.name) return;

    if (!isDrilledDown) {
      onSelectCategory(data.name);
    } else if (activeParent) {
      if (selectedSubcategory === data.name) {
        onSelectSubcategory(activeParent.category, null);
      } else {
        onSelectSubcategory(activeParent.category, data.name);
      }
    }
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item: BarDatum = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-2.5 shadow-xl text-xs space-y-1 min-w-[170px]">
          <div className="font-semibold text-slate-100">{item.name}</div>
          <div className="flex items-center justify-between text-slate-300">
            <span>Spend:</span>
            <span className="font-mono font-medium text-slate-100">
              {formatCurrency(item.amount)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Share:</span>
            <span className="font-mono">{item.percentage}% ({item.count} items)</span>
          </div>
          <div className="text-[10px] text-indigo-400 pt-0.5 border-t border-slate-800">
            {isDrilledDown ? 'Click to filter ledger' : 'Click to drill down & filter'}
          </div>
        </div>
      );
    }
    return null;
  };

  if (!categories || categories.length === 0) {
    return (
      <Card className="h-full flex flex-col items-center justify-center py-8 text-center">
        <Layers className="w-8 h-8 text-slate-600 mb-2" />
        <p className="text-sm font-medium text-slate-400">No expense records found for this period</p>
      </Card>
    );
  }

  const chartHeight = Math.max(150, chartData.length * 32);

  return (
    <Card className="h-full flex flex-col min-h-0 p-4">
      <CardHeader className="shrink-0 pb-2 mb-2">
        <div className="min-w-0">
          {isDrilledDown && activeParent ? (
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors shrink-0"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>All</span>
              </button>
              <CardTitle className="truncate flex items-center gap-1.5">
                <span>{activeParent.categoryEmoji || '📁'}</span>
                <span className="truncate">{activeParent.category}</span>
              </CardTitle>
            </div>
          ) : (
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-400" />
              Category Spend
            </CardTitle>
          )}
          <p className="text-[11px] text-slate-400 mt-0.5">
            {isDrilledDown
              ? 'Click a subcategory bar to filter, or All to drill up'
              : 'Click any bar to drill down into subcategories & filter'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {selectedCategory ? (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-950/80 text-indigo-300 border border-indigo-700/70 hover:bg-indigo-900/80 transition-colors"
            >
              <span>Reset</span>
              <X className="w-3 h-3" />
            </button>
          ) : (
            <span className="text-xs font-mono text-slate-400 font-medium">
              {categories.length} cats
            </span>
          )}
        </div>
      </CardHeader>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        <div style={{ height: `${chartHeight}px`, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 2, right: 98, left: 2, bottom: 2 }}
              barCategoryGap="22%"
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="label"
                width={126}
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#cbd5e1', fontSize: 11 }}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
              />
              <Bar
                dataKey="amount"
                radius={[0, 4, 4, 0]}
                className="cursor-pointer"
                onClick={(entry) => handleBarClick(entry as unknown as BarDatum)}
                isAnimationActive={false}
              >
                {chartData.map((entry) => {
                  const isSubSelected = isDrilledDown && selectedSubcategory === entry.name;
                  const isSubDimmed = Boolean(isDrilledDown && selectedSubcategory && !isSubSelected);
                  const fill = isSubSelected
                    ? '#818cf8'
                    : isSubDimmed
                    ? '#334155'
                    : isDrilledDown
                    ? '#6366f1'
                    : '#e2e8f0';

                  return <Cell key={entry.name} fill={fill} />;
                })}
                <LabelList
                  dataKey="valueLabel"
                  position="right"
                  fill="#94a3b8"
                  fontSize={10}
                  className="font-mono"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
