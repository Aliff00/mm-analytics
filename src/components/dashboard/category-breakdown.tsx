import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { CategorySummary } from '@/core/types/analytics';
import { formatCurrency } from '@/core/utils/currency';
import { PieChart, ChevronDown, ChevronRight, Layers, X } from 'lucide-react';

interface CategoryBreakdownProps {
  categories: CategorySummary[];
  selectedCategory: string | null;
  selectedSubcategory: string | null;
  onSelectCategory: (category: string | null) => void;
  onSelectSubcategory: (category: string, subcategory: string | null) => void;
}

export function CategoryBreakdown({
  categories,
  selectedCategory,
  selectedSubcategory,
  onSelectCategory,
  onSelectSubcategory,
}: CategoryBreakdownProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleExpand = (e: React.MouseEvent, catName: string) => {
    e.stopPropagation();
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(catName)) {
        next.delete(catName);
      } else {
        next.add(catName);
      }
      return next;
    });
  };

  const handleCategoryClick = (catName: string) => {
    if (selectedCategory === catName && !selectedSubcategory) {
      onSelectCategory(null);
    } else {
      onSelectCategory(catName);
      setExpandedCategories(prev => {
        const next = new Set(prev);
        next.add(catName);
        return next;
      });
    }
  };

  const handleSubcategoryClick = (e: React.MouseEvent, catName: string, subName: string) => {
    e.stopPropagation();
    if (selectedCategory === catName && selectedSubcategory === subName) {
      onSelectSubcategory(catName, null);
    } else {
      onSelectSubcategory(catName, subName);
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
    <Card className="h-full flex flex-col min-h-0 p-4">
      <CardHeader className="shrink-0 pb-2.5 mb-2.5">
        <div>
          <CardTitle className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-slate-400" />
            Category & Subcategory Breakdown
          </CardTitle>
          <p className="text-xs text-slate-400 mt-0.5">
            Click any category or subcategory to cross-filter the dashboard
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedCategory ? (
            <button
              onClick={() => onSelectCategory(null)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-950/80 text-indigo-300 border border-indigo-700/70 hover:bg-indigo-900/80 transition-colors"
            >
              <span>Clear</span>
              <X className="w-3 h-3" />
            </button>
          ) : (
            <span className="text-xs font-mono text-slate-400 font-medium">
              {categories.length} categories
            </span>
          )}
        </div>
      </CardHeader>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2.5">
        {categories.map((cat) => {
          const isExpanded = expandedCategories.has(cat.category);
          const isSelected = selectedCategory === cat.category;
          const isDimmed = Boolean(selectedCategory && !isSelected);

          return (
            <div
              key={cat.category}
              onClick={() => handleCategoryClick(cat.category)}
              className={`border rounded-lg p-3 cursor-pointer select-none transition-all ${
                isSelected
                  ? 'border-indigo-500/70 bg-indigo-950/30 ring-1 ring-indigo-500/40'
                  : isDimmed
                  ? 'border-slate-800/70 bg-slate-950/30 opacity-45 hover:opacity-85 hover:border-slate-700'
                  : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg leading-none shrink-0">
                    {cat.categoryEmoji || '📁'}
                  </span>
                  <div className="truncate">
                    <div className="text-sm font-semibold text-slate-200 group-hover:text-white flex items-center gap-1.5">
                      <span>{cat.category}</span>
                      {cat.subcategories.length > 0 && (
                        <button
                          type="button"
                          onClick={(e) => toggleExpand(e, cat.category)}
                          className="p-0.5 rounded text-slate-500 hover:text-slate-200 hover:bg-slate-800"
                          aria-label={isExpanded ? 'Collapse subcategories' : 'Expand subcategories'}
                        >
                          {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {cat.count} transactions • {cat.subcategories.length} subcategories
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 ml-4">
                  <div className="font-mono text-sm font-semibold text-slate-100">
                    {formatCurrency(cat.amount)}
                  </div>
                  <div className="font-mono text-xs text-slate-400">
                    {cat.percentage}% of spend
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isSelected ? 'bg-indigo-400' : 'bg-slate-200'
                  }`}
                  style={{ width: `${Math.min(100, cat.percentage)}%` }}
                />
              </div>

              {/* Expanded Subcategories */}
              {isExpanded && cat.subcategories.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-1.5 pl-6 animate-in fade-in duration-150">
                  {cat.subcategories.map((sub) => {
                    const isSubSelected = isSelected && selectedSubcategory === sub.name;
                    const isSubDimmed = Boolean(isSelected && selectedSubcategory && !isSubSelected);

                    return (
                      <div
                        key={sub.name}
                        onClick={(e) => handleSubcategoryClick(e, cat.category, sub.name)}
                        className={`flex items-center justify-between text-xs py-1.5 px-2 rounded transition-colors cursor-pointer ${
                          isSubSelected
                            ? 'bg-indigo-950/80 text-indigo-200 border border-indigo-700/70'
                            : isSubDimmed
                            ? 'opacity-45 hover:opacity-85 hover:bg-slate-800/50 text-slate-400'
                            : 'hover:bg-slate-800/50 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${isSubSelected ? 'bg-indigo-400' : 'bg-slate-600'}`} />
                          <span>{sub.name}</span>
                          <span className="text-[10px] text-slate-500">({sub.count})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-slate-500 font-mono">
                            {sub.percentage}%
                          </span>
                          <span className="font-mono font-medium text-slate-200">
                            {formatCurrency(sub.amount)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
