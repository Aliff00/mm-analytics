import React, { useMemo, useState } from 'react';
import { useLedger } from '@/hooks/use-ledger';
import { Header } from '@/components/layout/header';
import { DatePickerPopover } from '@/components/layout/date-picker-popover';
import { Dropzone } from '@/components/ingestion/dropzone';
import { ImportSummaryModal } from '@/components/ingestion/import-summary-modal';
import { KpiStrip } from '@/components/dashboard/kpi-strip';
import { TrajectoryChart } from '@/components/dashboard/trajectory-chart';
import { CategoryBreakdown } from '@/components/dashboard/category-breakdown';
import { LedgerTable } from '@/components/ledger/ledger-table';
import { DriveSyncModal } from '@/components/settings/drive-sync-modal';
import { IngestionBatchResult } from '@/core/types/ledger';
import { buildTrajectorySeries } from '@/analytics/trajectory';
import { getCategoryColor } from '@/core/utils/colors';
import { loadSampleData } from '@/storage/sample-data';
import {
  ShieldCheck,
  Sparkles,
  Lock,
  Cpu,
  Database,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export function App() {
  const {
    allTransactions,
    monthTransactions,
    availableYears,
    monthsWithData,
    activeMonth,
    setActiveMonth,
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,
    isAllTime,
    setIsAllTime,
    isCustomRange,
    activeBudget,
    cashFlow,
    burnRate,
    carriedForward,
    trajectory,
    categoryTree,
    isEmpty,
  } = useLedger();

  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [importResult, setImportResult] = useState<IngestionBatchResult | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  const handleSelectPeriodMonth = (ym: string) => {
    setIsAllTime(false);
    setDateFrom('');
    setDateTo('');
    setActiveMonth(ym);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  const handleSelectPeriodRange = (from: string, to: string) => {
    setIsAllTime(false);
    setDateFrom(from);
    setDateTo(to);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  const handleSelectAllTime = () => {
    setDateFrom('');
    setDateTo('');
    setIsAllTime(true);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  const handleSelectCategory = (category: string | null) => {
    setSelectedCategory(category);
    setSelectedSubcategory(null);
  };

  const handleSelectSubcategory = (category: string, subcategory: string | null) => {
    setSelectedCategory(category);
    setSelectedSubcategory(subcategory);
  };

  const filteredTrajectory = useMemo(() => {
    if (!selectedCategory) return trajectory;
    const matchesFilter = (t: { category: string; subcategory: string }) => {
      if (t.category !== selectedCategory) return false;
      if (selectedSubcategory && (t.subcategory || 'General') !== selectedSubcategory) return false;
      return true;
    };
    const filteredMonthTx = monthTransactions.filter(matchesFilter);
    const filteredPastTx = allTransactions.filter(t => {
      const ym = `${t.year}-${String(t.month).padStart(2, '0')}`;
      return ym < activeMonth && matchesFilter(t);
    });
    return buildTrajectorySeries(
      filteredMonthTx,
      activeMonth,
      activeBudget.totalBudgetLimit,
      filteredPastTx
    );
  }, [selectedCategory, selectedSubcategory, trajectory, monthTransactions, allTransactions, activeMonth, activeBudget.totalBudgetLimit]);

  const activeFilterLabel = selectedCategory
    ? selectedSubcategory
      ? `${selectedCategory} • ${selectedSubcategory}`
      : selectedCategory
    : null;

  const handleImportComplete = (result: IngestionBatchResult) => {
    setImportResult(result);
    if (result.dateRange.max) {
      const targetMonth = result.dateRange.max.slice(0, 7);
      if (targetMonth) {
        setActiveMonth(targetMonth);
      }
    }
  };

  return (
    <div className={`${isEmpty ? 'min-h-screen' : 'min-h-screen lg:h-screen lg:overflow-hidden'} bg-slate-950 text-slate-100 flex flex-col font-sans`}>
      {/* Global Minimal Top Bar */}
      <Header
        onOpenDriveModal={() => setIsDriveModalOpen(true)}
        onImportComplete={handleImportComplete}
        totalTransactionsCount={allTransactions.length}
      />

      {/* Main Content Area */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 ${isEmpty ? 'py-6 space-y-6' : 'py-4 flex flex-col min-h-0'}`}>
        {isEmpty ? (
          /* Empty State Hero */
          <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md border border-slate-700 flex items-center justify-center overflow-hidden p-2">
                <img
                  src="/icons/app-icon.png"
                  alt="mm-analytics"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Zero-Liability & Zero-Knowledge Architecture</span>
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-100">
                Forward-looking intelligence for iOS Money Manager.
              </h1>
              <p className="text-sm text-slate-400 max-w-lg mx-auto">
                Drop your standard Money Manager Excel export to track budget pacing velocity, detect hidden recurring bills, and calculate true net cash flow.
              </p>
            </div>

            {/* Dropzone */}
            <div className="pt-2">
              <Dropzone onImportComplete={handleImportComplete} />
            </div>

            {/* Quick Demo Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <span className="text-xs text-slate-500">Want to test it first without exporting?</span>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await loadSampleData();
                }}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400 mr-1.5" />
                Load Sample Money Manager Dataset
              </Button>
            </div>

            {/* Architecture Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-slate-800/80 text-left">
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                <Lock className="w-5 h-5 text-slate-300 mb-2" />
                <h4 className="text-xs font-semibold text-slate-100">Zero Server Telemetry</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  All aggregations, parsing, and rendering execute in your browser. No financial rows leave your device.
                </p>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                <Cpu className="w-5 h-5 text-slate-300 mb-2" />
                <h4 className="text-xs font-semibold text-slate-100">Deterministic Upserts</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Drop cumulative files monthly without duplicating records. SHA-256 fingerprinting guarantees clean merges.
                </p>
              </div>

              <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg">
                <Database className="w-5 h-5 text-slate-300 mb-2" />
                <h4 className="text-xs font-semibold text-slate-100">Dual-Tier Persistence</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Local IndexedDB keeps state across tab reloads. Optional Google Drive sync enables cross-device backup.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Active Dashboard View — Single Viewport */
          <div className="flex-1 min-h-0 flex flex-col gap-4 animate-in fade-in duration-200">
            {/* Dashboard Toolbar: Dynamic Single-Button Date Slicer */}
            <div className="shrink-0 flex items-center justify-between gap-2.5">
              <DatePickerPopover
                activeMonth={activeMonth}
                availableYears={availableYears}
                monthsWithData={monthsWithData}
                dateFrom={dateFrom}
                dateTo={dateTo}
                isAllTime={isAllTime}
                isCustomRange={isCustomRange}
                onSelectMonth={handleSelectPeriodMonth}
                onSelectRange={handleSelectPeriodRange}
                onSelectAllTime={handleSelectAllTime}
              />

              <div className="text-xs text-slate-400">
                <span className="font-semibold text-slate-200 font-mono">{monthTransactions.length}</span> items
              </div>
            </div>

            {/* Top KPI Metrics Strip */}
            <div className="shrink-0">
              <KpiStrip
                cashFlow={cashFlow}
                burnRate={burnRate}
                carriedForward={carriedForward}
              />
            </div>

            {/* Main Single-Page Layout */}
            <div className="flex-1 min-h-0 flex flex-col gap-3.5">
              {/* Middle Row: Trajectory Chart (7 cols) + Category Breakdown (5 cols) — 50% */}
              <div className="flex-1 min-h-[220px] grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-7 min-h-[240px] lg:min-h-0 lg:h-full">
                  <TrajectoryChart
                    data={filteredTrajectory}
                    totalBudget={burnRate.totalBudget}
                    filterLabel={activeFilterLabel}
                    accentColor={selectedCategory ? getCategoryColor(selectedCategory) : '#f8fafc'}
                  />
                </div>

                <div className="lg:col-span-5 min-h-[260px] lg:min-h-0 lg:h-full">
                  <CategoryBreakdown
                    categories={categoryTree}
                    selectedCategory={selectedCategory}
                    selectedSubcategory={selectedSubcategory}
                    onSelectCategory={handleSelectCategory}
                    onSelectSubcategory={handleSelectSubcategory}
                  />
                </div>
              </div>

              {/* Bottom Row: Full-Width Scrollable Transactions — 50% */}
              <div className="flex-1 min-h-[220px]">
                <LedgerTable
                  transactions={monthTransactions}
                  selectedCategory={selectedCategory}
                  selectedSubcategory={selectedSubcategory}
                  onCategoryChange={handleSelectCategory}
                  onClearSubcategory={() => setSelectedSubcategory(null)}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer (Landing only so dashboard fits one screen) */}
      {isEmpty && (
        <footer className="border-t border-slate-800 bg-slate-950 py-6 mt-12 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <span className="font-semibold text-slate-300">mm-analytics</span> • Open-source, client-side financial intelligence
            </div>
            <div className="flex items-center gap-4 text-slate-500">
              <span>Transfer Isolation Active</span>
              <span>•</span>
              <span>IndexedDB Tier-1 Active</span>
            </div>
          </div>
        </footer>
      )}

      {/* Modals */}
      <DriveSyncModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
      />

      <ImportSummaryModal
        isOpen={Boolean(importResult)}
        onClose={() => setImportResult(null)}
        result={importResult}
      />
    </div>
  );
}
export default App;
