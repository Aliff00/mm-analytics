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
  color: string;
}

const CATEGORY_PALETTE = [
  '#38bdf8', // sky-400
  '#818cf8', // indigo-400
  '#34d399', // emerald-400
  '#fbbf24', // amber-400
  '#f472b6', // pink-400
  '#a78bfa', // violet-400
  '#2dd4bf', // teal-400
  '#fb7185', // rose-400
];

const SUBCATEGORY_PALETTE = [
  '#818cf8', // indigo-400
  '#38bdf8', // sky-400
  '#a78bfa', // violet-400
  '#2dd4bf', // teal-400
  '#60a5fa', // blue-400
  '#c084fc', // purple-400
];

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
      return activeParent.subcategories.map((sub, idx) => ({
        name: sub.name,
        label: sub.name.length > 18 ? `${sub.name.slice(0, 17)}…` : sub.name,
        amount: sub.amount,
        percentage: sub.percentage,
        count: sub.count,
        valueLabel: `${formatCompactCurrency(sub.amount)} · ${sub.percentage}%`,
        color: SUBCATEGORY_PALETTE[idx % SUBCATEGORY_PALETTE.length],
      }));
    }

    return categories.map((cat, idx) => {
      const prefix = cat.categoryEmoji ? `${cat.categoryEmoji} ` : '';
      const rawLabel = `${prefix}${cat.category}`;
      return {
        name: cat.category,
        label: rawLabel.length > 20 ? `${rawLabel.slice(0, 19)}…` : rawLabel,
        amount: cat.amount,
        percentage: cat.percentage,
        count: cat.count,
        valueLabel: `${formatCompactCurrency(cat.amount)} · ${cat.percentage}%`,
        color: CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length],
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
        <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-lg p-3 shadow-2xl text-xs space-y-1.5 min-w-[185px]">
          <div className="flex items-center gap-2 font-semibold text-slate-100">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate">{item.name}</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>Spend:</span>
            <span className="font-mono font-semibold text-slate-100">
              {formatCurrency(item.amount)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Share:</span>
            <span className="font-mono">{item.percentage}% ({item.count} items)</span>
          </div>
          <div className="text-[10px] text-sky-400 pt-1 border-t border-slate-800">
            {isDrilledDown ? 'Click bar to filter ledger' : 'Click bar to drill down & filter'}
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

  const chartHeight = Math.max(150, chartData.length * 34);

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
              <BarChart3 className="w-4 h-4 text-sky-400" />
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
              margin={{ top: 4, right: 112, left: 4, bottom: 4 }}
              barCategoryGap="24%"
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="label"
                width={128}
                tickLine={false}
                axisLine={false}
                tick={({ x, y, payload }) => (
                  <text
                    x={x}
                    y={y}
                    dy={4}
                    textAnchor="end"
                    fill="#e2e8f0"
                    fontSize={11}
                    fontWeight={500}
                  >
                    {payload.value}
                  </text>
                )}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: 'rgba(148, 163, 184, 0.06)', radius: 6 }}
              />
              <Bar
                dataKey="amount"
                barSize={15}
                radius={[6, 6, 6, 6]}
                background={{ fill: '#0f172a', radius: 6 }}
                className="cursor-pointer"
                onClick={(entry) => handleBarClick(entry as unknown as BarDatum)}
                isAnimationActive={false}
              >
                {chartData.map((entry) => {
                  const isSubSelected = isDrilledDown && selectedSubcategory === entry.name;
                  const isSubDimmed = Boolean(isDrilledDown && selectedSubcategory && !isSubSelected);

                  return (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      fillOpacity={isSubDimmed ? 0.25 : 0.92}
                      stroke={isSubSelected ? '#f8fafc' : 'none'}
                      strokeWidth={isSubSelected ? 1.5 : 0}
                    />
                  );
                })}
                <LabelList
                  dataKey="valueLabel"
                  content={({ x, y, width, height, value }: any) => (
                    <text
                      x={(Number(x) || 0) + (Number(width) || 0) + 8}
                      y={(Number(y) || 0) + (Number(height) || 0) / 2 + 3.5}
                      fill="#cbd5e1"
                      fontSize={10}
                      fontFamily="JetBrains Mono, ui-monospace, monospace"
                    >
                      {value}
                    </text>
                  )}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
