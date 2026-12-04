import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { TrajectoryPoint } from '@/core/types/analytics';
import { formatCurrency, formatCompactCurrency } from '@/core/utils/currency';
import { TrendingUp, Info } from 'lucide-react';

interface TrajectoryChartProps {
  data: TrajectoryPoint[];
  totalBudget: number;
  filterLabel?: string | null;
}

export function TrajectoryChart({ data, totalBudget, filterLabel }: TrajectoryChartProps) {
  if (!data || data.length === 0) {
    return null;
  }

  // Format custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const item: TrajectoryPoint = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl text-xs space-y-1.5 min-w-[200px]">
          <div className="font-semibold text-slate-100 border-b border-slate-800 pb-1">
            Day {label} ({item.date})
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-100 inline-block" />
              Actual Cumulative:
            </span>
            <span className="font-mono font-medium text-slate-100">
              {item.isPastOrToday ? formatCurrency(item.actualCumulativeSpend) : '—'}
            </span>
          </div>
          {item.benchmarkAvgSpend !== undefined && (
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block" />
                Past Months Avg:
              </span>
              <span className="font-mono text-slate-300">
                {formatCurrency(item.benchmarkAvgSpend)}
              </span>
            </div>
          )}
          {!item.isPastOrToday && (
            <div className="flex items-center justify-between text-indigo-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 inline-block" />
                Projected Spend:
              </span>
              <span className="font-mono font-medium">
                {formatCurrency(item.projectedSpend)}
              </span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="h-full flex flex-col min-h-0 p-4">
      <CardHeader className="shrink-0 flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 mb-2">
        <div>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-slate-400" />
            Cumulative Spend Trajectory (Days 1–31)
            {filterLabel && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-700/70">
                {filterLabel}
              </span>
            )}
          </CardTitle>
          <p className="text-xs text-slate-400 mt-0.5">
            Cumulative daily spend vs. your past months average
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400 font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-slate-100 rounded-full" />
            <span>Actual Spend</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-500" />
            <span>Past Avg</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-indigo-400" />
            <span>Projected</span>
          </div>
        </div>
      </CardHeader>

      <div className="flex-1 min-h-[160px] w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 14, left: 4, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
            <XAxis
              dataKey="day"
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
              tickFormatter={(v) => `D${v}`}
            />
            <YAxis
              width={60}
              stroke="#94a3b8"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tick={({ x, y, payload }) => (
                <text
                  x={x}
                  y={y}
                  dy={4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize={11}
                  fontFamily="JetBrains Mono, ui-monospace, monospace"
                >
                  {formatCompactCurrency(payload.value)}
                </text>
              )}
            />
            <Tooltip
              content={<CustomTooltip />}
              offset={18}
              allowEscapeViewBox={{ x: false, y: true }}
              wrapperStyle={{ pointerEvents: 'none', zIndex: 50 }}
            />

            {/* Past Months Average Curve */}
            <Line
              type="monotone"
              dataKey="benchmarkAvgSpend"
              stroke="#64748b"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              isAnimationActive={false}
            />

            {/* Projected Spend for future days */}
            <Line
              type="monotone"
              dataKey="projectedSpend"
              stroke="#818cf8"
              strokeWidth={1.5}
              strokeDasharray="3 3"
              dot={false}
              isAnimationActive={false}
            />

            {/* Actual Spend Area + Line */}
            <Area
              type="monotone"
              dataKey="actualCumulativeSpend"
              fill="#1e293b"
              fillOpacity={0.55}
              stroke="#f8fafc"
              strokeWidth={2}
              dot={{ r: 2, fill: '#f8fafc' }}
              activeDot={{ r: 4, strokeWidth: 0, fill: '#f8fafc' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

