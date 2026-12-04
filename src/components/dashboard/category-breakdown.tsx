import React, { useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { CategorySummary } from '@/core/types/analytics';
import { formatCurrency } from '@/core/utils/currency';
import { BarChart3, ArrowLeft, Layers, X } from 'lucide-react';

interface CategoryBreakdownProps {
  categories: CategorySummary[];
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  onSelectCategory: (category: string | null) => void;
  onSelectSubcategory: (category: string, subcategory: string | null) => void;
}

interface BarItem {
  name: string;
  label: string;
  amount: number;
  percentage: number;
  count: number;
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
  const [hoveredItem, setHoveredItem] = useState<{
    item: BarItem;
    x: number;
    y: number;
  } | null>(null);

  const activeParent = useMemo(() => {
    if (!selectedCategory) return null;
    return categories.find((c) => c.category === selectedCategory) || null;
  }, [categories, selectedCategory]);

  const isDrilledDown = Boolean(activeParent);

  const barItems: BarItem[] = useMemo(() => {
    if (activeParent) {
      return activeParent.subcategories.map((sub, idx) => ({
        name: sub.name,
        label: sub.name,
        amount: sub.amount,
        percentage: sub.percentage,
        count: sub.count,
        color: SUBCATEGORY_PALETTE[idx % SUBCATEGORY_PALETTE.length],
      }));
    }

    return categories.map((cat, idx) => ({
      name: cat.category,
      label: cat.categoryEmoji ? `${cat.categoryEmoji} ${cat.category}` : cat.category,
      amount: cat.amount,
      percentage: cat.percentage,
      count: cat.count,
      color: CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length],
    }));
  }, [categories, activeParent]);

  const maxAmount = useMemo(() => {
    if (barItems.length === 0) return 1;
    return Math.max(...barItems.map((i) => i.amount), 1);
  }, [barItems]);

  const handleBarClick = (item: BarItem) => {
    if (!isDrilledDown) {
      onSelectCategory(item.name);
      setHoveredItem(null);
    } else if (activeParent) {
      if (selectedSubcategory === item.name) {
        onSelectSubcategory(activeParent.category, null);
      } else {
        onSelectSubcategory(activeParent.category, item.name);
      }
    }
  };

  if (!categories || categories.length === 0) {
    return (
      <Card className="h-full flex flex-col items-center justify-center py-8 text-center">
        <Layers className="w-8 h-8 text-slate-600 mb-2" />
        <p className="text-sm font-medium text-slate-400">No expense records found for this period</p>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col min-h-0 p-4 relative">
      <CardHeader className="shrink-0 pb-2.5 mb-2.5">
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
              {categories.length}
            </span>
          )}
        </div>
      </CardHeader>

      <div
        className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2"
        onMouseLeave={() => setHoveredItem(null)}
      >
        {barItems.map((item) => {
          const widthPct = Math.max(3, (item.amount / maxAmount) * 100);
          const isSubSelected = isDrilledDown && selectedSubcategory === item.name;
          const isSubDimmed = Boolean(isDrilledDown && selectedSubcategory && !isSubSelected);

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => handleBarClick(item)}
              onMouseMove={(e) => {
                setHoveredItem({
                  item,
                  x: e.clientX,
                  y: e.clientY,
                });
              }}
              onMouseLeave={() => setHoveredItem(null)}
              className={`group relative w-full h-8 rounded-lg bg-slate-950/80 border overflow-hidden text-left transition-all flex items-center ${
                isSubSelected
                  ? 'border-slate-200/80 ring-1 ring-slate-200/40'
                  : isSubDimmed
                  ? 'border-slate-800/60 opacity-35 hover:opacity-75'
                  : 'border-slate-800/90 hover:border-slate-700'
              }`}
            >
              {/* Proportional Filled Bar */}
              <div
                className="absolute inset-y-0 left-0 rounded-lg transition-all duration-300"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: `${item.color}30`,
                  borderRight: `2px solid ${item.color}`,
                }}
              />

              {/* Label Inside Bar */}
              <div className="relative z-10 w-full px-3 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-100 truncate">
                  {item.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating Non-Blocking Tooltip */}
      {hoveredItem && (
        <div
          className="fixed z-50 pointer-events-none bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-lg p-3 shadow-2xl text-xs space-y-1.5 min-w-[185px]"
          style={{
            left: typeof window !== 'undefined' ? Math.min(hoveredItem.x + 18, window.innerWidth - 210) : hoveredItem.x + 18,
            top: typeof window !== 'undefined' ? Math.min(hoveredItem.y + 18, window.innerHeight - 130) : hoveredItem.y + 18,
          }}
        >
          <div className="flex items-center gap-2 font-semibold text-slate-100">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: hoveredItem.item.color }}
            />
            <span className="truncate">{hoveredItem.item.name}</span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span>Spend:</span>
            <span className="font-mono font-semibold text-slate-100">
              {formatCurrency(hoveredItem.item.amount)}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Share:</span>
            <span className="font-mono">
              {hoveredItem.item.percentage}% ({hoveredItem.item.count} items)
            </span>
          </div>
          <div className="text-[10px] text-sky-400 pt-1 border-t border-slate-800">
            {isDrilledDown ? 'Click bar to filter ledger' : 'Click bar to drill down & filter'}
          </div>
        </div>
      )}
    </Card>
  );
}
