import React, { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { formatMonthName, getCurrentYearMonth } from '@/core/utils/dates';

const MONTHS = [
  { num: '01', short: 'Jan' },
  { num: '02', short: 'Feb' },
  { num: '03', short: 'Mar' },
  { num: '04', short: 'Apr' },
  { num: '05', short: 'May' },
  { num: '06', short: 'Jun' },
  { num: '07', short: 'Jul' },
  { num: '08', short: 'Aug' },
  { num: '09', short: 'Sep' },
  { num: '10', short: 'Oct' },
  { num: '11', short: 'Nov' },
  { num: '12', short: 'Dec' },
];

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

interface DatePickerPopoverProps {
  activeMonth: string;
  availableYears: number[];
  monthsWithData: Set<string>;
  dateFrom: string;
  dateTo: string;
  isAllTime: boolean;
  isCustomRange: boolean;
  onSelectMonth: (yearMonth: string) => void;
  onSelectRange: (from: string, to: string) => void;
  onSelectAllTime: () => void;
}

export function DatePickerPopover({
  activeMonth,
  availableYears,
  monthsWithData,
  dateFrom,
  dateTo,
  isAllTime,
  isCustomRange,
  onSelectMonth,
  onSelectRange,
  onSelectAllTime,
}: DatePickerPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [viewYear, setViewYear] = useState<number>(() => parseInt(activeMonth.split('-')[0], 10));
  const [draftFrom, setDraftFrom] = useState(dateFrom);
  const [draftTo, setDraftTo] = useState(dateTo);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewYear(parseInt(activeMonth.split('-')[0], 10));
  }, [activeMonth]);

  useEffect(() => {
    setDraftFrom(dateFrom);
    setDraftTo(dateTo);
  }, [dateFrom, dateTo]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const applyPreset = (presetId: string) => {
    const now = new Date();
    setActivePreset(presetId);

    if (presetId === 'this_month') {
      onSelectMonth(getCurrentYearMonth());
      setIsOpen(false);
      return;
    }
    if (presetId === 'last_month') {
      const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      onSelectMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
      setIsOpen(false);
      return;
    }
    if (presetId === 'last_7') {
      const from = new Date(now);
      from.setDate(now.getDate() - 6);
      onSelectRange(toISODate(from), toISODate(now));
      setIsOpen(false);
      return;
    }
    if (presetId === 'last_30') {
      const from = new Date(now);
      from.setDate(now.getDate() - 29);
      onSelectRange(toISODate(from), toISODate(now));
      setIsOpen(false);
      return;
    }
    if (presetId === 'last_3m') {
      const from = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      onSelectRange(toISODate(from), toISODate(now));
      setIsOpen(false);
      return;
    }
    if (presetId === 'ytd') {
      const from = new Date(now.getFullYear(), 0, 1);
      onSelectRange(toISODate(from), toISODate(now));
      setIsOpen(false);
      return;
    }
    if (presetId === 'all_time') {
      onSelectAllTime();
      setIsOpen(false);
    }
  };

  const handleMonthClick = (monthNum: string) => {
    setActivePreset(null);
    onSelectMonth(`${viewYear}-${monthNum}`);
    setIsOpen(false);
  };

  const handleApplyCustom = () => {
    if (!draftFrom && !draftTo) return;
    setActivePreset(null);
    onSelectRange(draftFrom, draftTo);
    setIsOpen(false);
  };

  const buttonLabel = isAllTime
    ? 'All Time'
    : isCustomRange
    ? `${dateFrom || '…'} → ${dateTo || '…'}`
    : formatMonthName(activeMonth);

  const presets = [
    { id: 'this_month', label: 'This Month' },
    { id: 'last_month', label: 'Last Month' },
    { id: 'last_7', label: 'Last 7 Days' },
    { id: 'last_30', label: 'Last 30 Days' },
    { id: 'last_3m', label: 'Last 3 Months' },
    { id: 'ytd', label: 'Year to Date' },
    { id: 'all_time', label: 'All Time' },
  ];

  const [selectedYearStr, selectedMonthStr] = activeMonth.split('-');

  return (
    <div ref={containerRef} className="relative">
      {/* Single Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all shadow-xs ${
          isOpen
            ? 'bg-slate-800 border-sky-500/70 text-slate-100 ring-1 ring-sky-500/40'
            : 'bg-slate-900 border-slate-800 text-slate-100 hover:border-slate-700 hover:bg-slate-800/80'
        }`}
      >
        <Calendar className="w-3.5 h-3.5 text-sky-400 shrink-0" />
        <span className="whitespace-nowrap">{buttonLabel}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dynamic Popover */}
      {isOpen && (
        <div className="absolute left-0 mt-2 z-50 w-[340px] sm:w-[440px] bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden animate-in fade-in duration-150">
          <div className="grid grid-cols-1 sm:grid-cols-12">
            {/* Left: Quick Relative Presets */}
            <div className="sm:col-span-4 bg-slate-950/60 border-b sm:border-b-0 sm:border-r border-slate-800 p-2.5 flex sm:flex-col gap-1 overflow-x-auto">
              {presets.map((p) => {
                const isActive =
                  (p.id === 'all_time' && isAllTime) ||
                  (activePreset === p.id && (isCustomRange || !isAllTime));
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors text-left ${
                      isActive
                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/40'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
                    }`}
                  >
                    <span>{p.label}</span>
                    {isActive && <Check className="w-3 h-3 text-sky-400 hidden sm:inline" />}
                  </button>
                );
              })}
            </div>

            {/* Right: Year + 12-Month Grid & Custom Range */}
            <div className="sm:col-span-8 p-3 space-y-3">
              {/* Year Switcher */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setViewYear(y => y - 1)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {availableYears.slice(0, 4).map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setViewYear(y)}
                      className={`px-2 py-0.5 rounded text-xs font-mono font-semibold transition-colors ${
                        viewYear === y
                          ? 'bg-slate-800 text-slate-100 border border-slate-700'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                  {!availableYears.includes(viewYear) && (
                    <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-slate-800 text-slate-100 border border-slate-700">
                      {viewYear}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setViewYear(y => y + 1)}
                  className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* 12-Month Grid */}
              <div className="grid grid-cols-4 gap-1.5">
                {MONTHS.map((m) => {
                  const ym = `${viewYear}-${m.num}`;
                  const hasData = monthsWithData.has(ym);
                  const isSelected =
                    !isAllTime &&
                    !isCustomRange &&
                    selectedYearStr === String(viewYear) &&
                    selectedMonthStr === m.num;

                  return (
                    <button
                      key={m.num}
                      type="button"
                      onClick={() => handleMonthClick(m.num)}
                      className={`relative py-1.5 rounded-md text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-sky-500 text-slate-950 font-semibold shadow-sm'
                          : hasData
                          ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700 border border-slate-700/60'
                          : 'bg-slate-950/50 text-slate-500 hover:bg-slate-800/50 hover:text-slate-300 border border-slate-800/60'
                      }`}
                    >
                      {m.short}
                      {hasData && !isSelected && (
                        <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-sky-400/80" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Custom From / To Range */}
              <div className="pt-2.5 border-t border-slate-800 space-y-2">
                <div className="text-[11px] font-medium text-slate-400">Custom Range</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={draftFrom}
                    onChange={(e) => setDraftFrom(e.target.value)}
                    className="w-full px-2 py-1 text-[11px] font-mono text-slate-200 bg-slate-950 border border-slate-800 rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500 [color-scheme:dark]"
                  />
                  <input
                    type="date"
                    value={draftTo}
                    onChange={(e) => setDraftTo(e.target.value)}
                    className="w-full px-2 py-1 text-[11px] font-mono text-slate-200 bg-slate-950 border border-slate-800 rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500 [color-scheme:dark]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCustom}
                  disabled={!draftFrom && !draftTo}
                  className="w-full py-1.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-950 hover:bg-white disabled:opacity-35 disabled:pointer-events-none transition-colors"
                >
                  Apply Range
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
