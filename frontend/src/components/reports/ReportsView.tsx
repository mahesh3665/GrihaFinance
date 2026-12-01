import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calendar,
  Filter,
  RotateCcw,
  CreditCard,
  Activity,
  PieChart as PieIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { Skeleton } from '../ui/Skeleton';
import { api } from '../../services/api';
import { ReportData, ReportRangePreset } from '../../types';
import { useCountUp } from '../../hooks/useCountUp';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useChartTheme, renderPiePercentLabel } from '../../hooks/useChartTheme';
import { getCategoryVisual } from '../budget/categoryIcons';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface ReportsViewProps {
  refreshTrigger?: number;
}

const RANGE_OPTIONS: Array<{ id: ReportRangePreset; label: string }> = [
  { id: 'this_month', label: 'This Month' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 3 Months' },
  { id: '6m', label: 'Last 6 Months' },
  { id: '12m', label: '12 Months' },
  { id: 'custom', label: 'Custom Range' },
];

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  currency: string;
}

const ReportTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, currency }) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-navy-950/95 dark:bg-gf-elevated/95 backdrop-blur-md text-white rounded-xl border border-white/10 dark:border-gf-border shadow-elevated px-3.5 py-2.5 text-xs space-y-1.5 animate-alert-enter">
      {label && (
        <p className="font-bold text-slate-200 border-b border-white/10 dark:border-gf-border pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const val = Number(entry.value ?? 0);
          const sign = val < 0 ? '-' : '';
          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-200">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || '#10B981' }}
                />
                {entry.name}
              </span>
              <span className="font-extrabold tabular-nums text-white">
                {sign}{currency}{Math.abs(val).toLocaleString('en-IN')}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ReportsSkeleton: React.FC = () => (
  <div className="space-y-6 animate-fade-in" aria-busy="true" aria-label="Loading financial reports">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-gf-card rounded-2xl border border-gf-border p-5 shadow-card space-y-3 animate-fade-up"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="w-8 h-8" rounded="lg" />
          </div>
          <Skeleton className="h-7 w-32" rounded="lg" />
          <Skeleton className="h-3 w-36" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="h-80 bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-4">
        <Skeleton className="h-4 w-48" />
        <div className="h-56 flex items-end justify-around gap-3 pt-4">
          {[55, 80, 45, 70, 62, 90].map((h, idx) => (
            <div
              key={idx}
              className="w-8 rounded-t-lg skeleton-shimmer"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>

      <div className="h-80 bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-4">
        <Skeleton className="h-4 w-52" />
        <Skeleton className="h-56 w-full" rounded="xl" />
      </div>
    </div>

    <div className="h-72 bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-4">
      <Skeleton className="h-4 w-44" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="h-44 w-44 mx-auto rounded-full border-[20px] border-gf-muted skeleton-shimmer" />
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-2 w-full" rounded="full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export const ReportsView: React.FC<ReportsViewProps> = ({ refreshTrigger = 0 }) => {
  const reducedMotion = useReducedMotion();
  const chart = useChartTheme();
  const now = new Date();
  const defaultStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const defaultEnd = now.toISOString().split('T')[0];

  const [range, setRange] = useState<ReportRangePreset>('this_month');
  const [customStart, setCustomStart] = useState<string>(defaultStart);
  const [customEnd, setCustomEnd] = useState<string>(defaultEnd);
  const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [barsReady, setBarsReady] = useState<boolean>(false);

  const loadReports = async () => {
    try {
      setLoading(true);
      setBarsReady(false);
      setError(null);
      const res = await api.getReports({
        range,
        startDate: range === 'custom' ? customStart : undefined,
        endDate: range === 'custom' ? customEnd : undefined,
        type: filterType,
        category: filterCategory,
      });
      if (res.success) {
        setData(res);
      }
    } catch (err: any) {
      console.error('Load reports error:', err);
      setError(err.message || 'Failed to load financial analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (range === 'custom' && (!customStart || !customEnd)) return;
    loadReports();
  }, [range, filterType, filterCategory, refreshTrigger]);

  useEffect(() => {
    if (!loading && data) {
      const raf = window.requestAnimationFrame(() => {
        setBarsReady(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [loading, data]);

  const handleApplyCustomRange = (e: React.FormEvent) => {
    e.preventDefault();
    if (customStart > customEnd) {
      setError('Start date must be earlier than or equal to end date.');
      return;
    }
    loadReports();
  };

  const handleResetFilters = () => {
    setRange('this_month');
    setFilterType('ALL');
    setFilterCategory('ALL');
  };

  const summary = data?.summary;
  const currency = data?.currency || '₹';

  // Animated summary figures driven strictly by real aggregated database values
  const animatedIncome = useCountUp(summary?.totalIncome ?? 0, 650);
  const animatedExpenses = useCountUp(summary?.totalExpenses ?? 0, 650);
  const animatedNet = useCountUp(summary?.netSavings ?? 0, 700);
  const animatedDailyAvg = useCountUp(summary?.averageDailySpend ?? 0, 650);
  const animatedSavingsRate = useCountUp(summary?.savingsRate ?? 0, 600);

  const hasActiveFilters =
    range !== 'this_month' || filterType !== 'ALL' || filterCategory !== 'ALL';

  const reportKey = `${range}-${filterType}-${filterCategory}-${data?.range.startDate ?? ''}`;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gf-text tracking-tight">
            Reports & Financial Analytics
          </h1>
          <p className="text-xs sm:text-sm text-gf-text-secondary mt-1">
            Analyze household cash flow trends, category distribution, and payment patterns from your real ledger.
          </p>
        </div>

        {data && (
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gf-card border border-gf-border shadow-subtle text-xs font-semibold text-gf-text-secondary self-start md:self-auto animate-fade-in">
            <Calendar className="w-4 h-4 text-gf-accent" />
            <span>
              {new Date(data.range.startDate).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}{' '}
              –{' '}
              {new Date(data.range.endDate).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>

      {/* Date Range Pills & Report Filters */}
      <Card className="animate-fade-up" style={{ animationDelay: '50ms' }}>
        <CardContent className="pt-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            {/* Date Range Preset Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {RANGE_OPTIONS.map((opt) => {
                const isSelected = range === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRange(opt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 active:scale-95 ${
                      isSelected
                        ? 'bg-navy-950 dark:bg-emerald-600 text-white shadow-sm'
                        : 'bg-gf-muted text-gf-text-secondary hover:bg-gf-border/60 hover:text-gf-text'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Flow & Category Filter Dropdowns */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gf-text-secondary mr-1">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                aria-label="Filter by flow type"
                className="text-xs rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2 px-3 bg-gf-secondary text-gf-text font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
              >
                <option value="ALL">All Flow (Income & Expense)</option>
                <option value="EXPENSE">Expenses Only</option>
                <option value="INCOME">Income Only</option>
              </select>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter by category"
                className="text-xs rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2 px-3 bg-gf-secondary text-gf-text font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent max-w-[180px] truncate"
              >
                <option value="ALL">All Categories</option>
                {(data?.availableCategories || []).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gf-text-secondary hover:text-gf-text px-2.5 py-2 rounded-xl bg-gf-muted hover:bg-gf-border/60 transition-all duration-150 active:scale-95 animate-fade-in"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Smooth Accordion Custom Date Picker */}
          <div
            className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              range === 'custom'
                ? 'grid-rows-[1fr] opacity-100 pt-2 border-t border-gf-border'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
            aria-hidden={range !== 'custom'}
          >
            <div className="overflow-hidden">
              <form
                onSubmit={handleApplyCustomRange}
                className="flex flex-wrap items-end gap-3 pt-1"
              >
                <div>
                  <label className="block text-[11px] font-bold text-gf-text mb-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    tabIndex={range === 'custom' ? 0 : -1}
                    className="text-xs rounded-xl border border-gf-border py-2 px-3 bg-gf-secondary text-gf-text focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gf-text mb-1">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    tabIndex={range === 'custom' ? 0 : -1}
                    className="text-xs rounded-xl border border-gf-border py-2 px-3 bg-gf-secondary text-gf-text focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                    required
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">
                  Apply Range
                </Button>
              </form>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Analytics Content */}
      {loading ? (
        <ReportsSkeleton />
      ) : error || !data || !summary ? (
        <Alert type="danger" title="Unable to load reports">
          {error || 'An error occurred while generating reports.'}
          <div className="mt-3">
            <Button size="sm" variant="outline" onClick={loadReports}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : (
        <div key={reportKey} className="space-y-6 sm:space-y-8 animate-fade-up">
          {/* 4 Animated Financial Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            <Card hoverable className="animate-fade-up" style={{ animationDelay: '40ms' }}>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                    Total Income
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="text-2xl font-extrabold text-gf-text mt-2.5 tabular-nums">
                  {currency}{animatedIncome.toLocaleString('en-IN')}
                </h3>
                <p className="text-xs text-gf-text-secondary mt-1">Recorded inflows in period</p>
              </CardContent>
            </Card>

            <Card hoverable className="animate-fade-up" style={{ animationDelay: '90ms' }}>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                    Total Expenses
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                    <TrendingDown className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="text-2xl font-extrabold text-gf-text mt-2.5 tabular-nums">
                  {currency}{animatedExpenses.toLocaleString('en-IN')}
                </h3>
                <p className="text-xs text-gf-text-secondary mt-1">
                  Across {summary.transactionCount} matching records
                </p>
              </CardContent>
            </Card>

            <Card hoverable className="animate-fade-up" style={{ animationDelay: '140ms' }}>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                    Net Cash Flow
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-navy-50 dark:bg-slate-500/20 text-navy-700 dark:text-slate-200 flex items-center justify-center">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>
                <h3
                  className={`text-2xl font-extrabold mt-2.5 tabular-nums ${
                    summary.netSavings >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {summary.netSavings < 0 ? '-' : ''}
                  {currency}{Math.abs(animatedNet).toLocaleString('en-IN')}
                </h3>
                <p className="text-xs text-gf-text-secondary mt-1">
                  <span className="font-semibold text-gf-text">{animatedSavingsRate}%</span> savings rate
                </p>
              </CardContent>
            </Card>

            <Card hoverable className="animate-fade-up" style={{ animationDelay: '190ms' }}>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                    Avg. Daily Spend
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Activity className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="text-2xl font-extrabold text-gf-text mt-2.5 tabular-nums">
                  {currency}{animatedDailyAvg.toLocaleString('en-IN')}
                </h3>
                <p className="text-xs text-gf-text-secondary mt-1">Daily average over selected days</p>
              </CardContent>
            </Card>
          </div>

          {/* Animated Bar Chart & Line Chart Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Animated Bar Chart: Income vs Expenses */}
            <Card hoverable className="animate-fade-up" style={{ animationDelay: '140ms' }}>
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-gf-accent" />
                    Income vs. Expenses Breakdown
                  </CardTitle>
                  <CardDescription>
                    Grouped by {data.range.granularity === 'month' ? 'month' : 'day'} from recorded transactions
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0 whitespace-nowrap">
                  <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary whitespace-nowrap">
                    <span
                      className="w-2.5 h-2.5 rounded inline-block shrink-0"
                      style={{ backgroundColor: chart.accent }}
                    />{' '}
                    Income
                  </span>
                  <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary whitespace-nowrap">
                    <span
                      className="w-2.5 h-2.5 rounded inline-block shrink-0"
                      style={{ backgroundColor: chart.error }}
                    />{' '}
                    Expenses
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {data.trendSeries.length === 0 ? (
                  <div className="h-64 flex items-center justify-center text-xs text-gf-text-secondary">
                    No activity recorded in this period.
                  </div>
                ) : (
                  <div className={`h-72 w-full ${chart.plotContainerClass}`}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={data.trendSeries}
                        margin={{ top: 12, right: 8, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chart.gridStroke} />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: chart.tickColor, fontSize: 11 }}
                          axisLine={{ stroke: chart.axisStroke }}
                          tickLine={false}
                          minTickGap={16}
                        />
                        <YAxis
                          tick={{ fill: chart.tickColor, fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(val) =>
                            `${currency}${Math.abs(val) >= 1000 ? `${val / 1000}k` : val}`
                          }
                        />
                        <Tooltip
                          cursor={{ fill: chart.cursorFill }}
                          animationDuration={160}
                          content={<ReportTooltip currency={currency} />}
                        />
                        <Bar
                          dataKey="income"
                          name="Income"
                          fill={chart.accent}
                          radius={[5, 5, 0, 0]}
                          maxBarSize={24}
                          isAnimationActive={!reducedMotion}
                          animationBegin={100}
                          animationDuration={750}
                          animationEasing="ease-out"
                        />
                        <Bar
                          dataKey="expenses"
                          name="Expenses"
                          fill={chart.error}
                          radius={[5, 5, 0, 0]}
                          maxBarSize={24}
                          isAnimationActive={!reducedMotion}
                          animationBegin={200}
                          animationDuration={750}
                          animationEasing="ease-out"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Animated Line Chart: Cumulative Cash Flow Trajectory */}
            <Card hoverable className="animate-fade-up" style={{ animationDelay: '220ms' }}>
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-gf-accent" />
                    Cumulative Cash-Flow Trajectory
                  </CardTitle>
                  <CardDescription>
                    Running net balance & period net flow across selected dates
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0 whitespace-nowrap">
                  <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary whitespace-nowrap">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: chart.accent }}
                    />{' '}
                    Cumulative Net
                  </span>
                  <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary whitespace-nowrap">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: chart.neutralSeries }}
                    />{' '}
                    Period Net
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {data.trendSeries.length === 0 ? (
                  <div className="h-64 flex items-center justify-center text-xs text-gf-text-secondary">
                    No activity recorded in this period.
                  </div>
                ) : (
                  <div className={`h-72 w-full ${chart.plotContainerClass}`}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={data.trendSeries}
                        margin={{ top: 12, right: 12, left: -10, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chart.gridStroke} />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: chart.tickColor, fontSize: 11 }}
                          axisLine={{ stroke: chart.axisStroke }}
                          tickLine={false}
                          minTickGap={16}
                        />
                        <YAxis
                          tick={{ fill: chart.tickColor, fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(val) =>
                            `${currency}${Math.abs(val) >= 1000 ? `${Math.round(val / 1000)}k` : val}`
                          }
                        />
                        <Tooltip
                          cursor={{ stroke: chart.cursorStroke, strokeDasharray: '3 3' }}
                          animationDuration={160}
                          content={<ReportTooltip currency={currency} />}
                        />
                        <Line
                          type="monotone"
                          dataKey="cumulativeNet"
                          name="Cumulative Net"
                          stroke={chart.accent}
                          strokeWidth={2.75}
                          dot={false}
                          activeDot={{ r: 5, fill: chart.accent, stroke: chart.dotStroke, strokeWidth: 2 }}
                          isAnimationActive={!reducedMotion}
                          animationBegin={140}
                          animationDuration={900}
                          animationEasing="ease-out"
                        />
                        <Line
                          type="monotone"
                          dataKey="net"
                          name="Period Net"
                          stroke={chart.neutralSeries}
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={false}
                          activeDot={{ r: 4, fill: chart.neutralSeries, stroke: chart.dotStroke, strokeWidth: 2 }}
                          isAnimationActive={!reducedMotion}
                          animationBegin={260}
                          animationDuration={850}
                          animationEasing="ease-out"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Animated Category Breakdown & Payment Methods Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Category Breakdown Card (8 cols) */}
            <Card hoverable className="lg:col-span-8 animate-fade-up" style={{ animationDelay: '280ms' }}>
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <PieIcon className="w-4 h-4 text-gf-accent" />
                    Category Breakdown
                  </CardTitle>
                  <CardDescription>
                    Share of {filterType === 'INCOME' ? 'income' : 'spending'} across household categories
                  </CardDescription>
                </div>
                <Badge variant="neutral" size="sm">
                  {data.categoryBreakdown.length} Categories
                </Badge>
              </CardHeader>
              <CardContent>
                {data.categoryBreakdown.length === 0 ? (
                  <div className="py-12 text-center text-xs text-gf-text-secondary">
                    No category data matches the current date range and filters.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className={`md:col-span-5 h-60 ${chart.plotContainerClass}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.categoryBreakdown}
                            dataKey="amount"
                            nameKey="category"
                            cx="50%"
                            cy="50%"
                            innerRadius={44}
                            outerRadius={70}
                            paddingAngle={3}
                            stroke={chart.pieStroke}
                            strokeWidth={2}
                            labelLine={false}
                            label={(props) => renderPiePercentLabel(props, chart.labelColor)}
                            isAnimationActive={!reducedMotion}
                            animationBegin={150}
                            animationDuration={800}
                            animationEasing="ease-out"
                          >
                            {data.categoryBreakdown.map((_entry, idx) => (
                              <Cell
                                key={`rep-cell-${idx}`}
                                fill={chart.piePalette[idx % chart.piePalette.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            animationDuration={150}
                            content={<ReportTooltip currency={currency} />}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="md:col-span-7 space-y-3">
                      {data.categoryBreakdown.map((item, idx) => {
                        const visual = getCategoryVisual(item.category, item.type);
                        const barColor = chart.piePalette[idx % chart.piePalette.length];

                        return (
                          <div
                            key={item.category}
                            className="group space-y-1.5 animate-fade-up"
                            style={{ animationDelay: `${260 + idx * 40}ms` }}
                          >
                            <div className="flex items-center justify-between text-xs gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${visual.bgClass} ${visual.textClass}`}
                                >
                                  {visual.icon}
                                </span>
                                <span className="font-bold text-gf-text truncate">
                                  {item.category}
                                </span>
                                <span className="text-[11px] text-gf-text-secondary shrink-0">
                                  ({item.count})
                                </span>
                              </div>
                              <div className="text-right shrink-0 tabular-nums">
                                <span className="font-extrabold text-gf-text">
                                  {currency}{item.amount.toLocaleString('en-IN')}
                                </span>
                                <span className="ml-1.5 text-[11px] font-semibold text-gf-text-secondary">
                                  {item.sharePercent}%
                                </span>
                              </div>
                            </div>

                            <div className="w-full bg-gf-muted h-1.5 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                style={{
                                  width: barsReady ? `${Math.min(100, item.sharePercent)}%` : '0%',
                                  backgroundColor: barColor,
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Channels Card (4 cols) */}
            <Card hoverable className="lg:col-span-4 animate-fade-up" style={{ animationDelay: '340ms' }}>
              <CardHeader>
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-gf-accent" />
                    Payment Channels
                  </CardTitle>
                  <CardDescription>Outflow by payment method</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                {data.paymentBreakdown.length === 0 ? (
                  <div className="py-10 text-center text-xs text-gf-text-secondary">
                    No expense payments in this period.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {data.paymentBreakdown.map((pm, idx) => (
                      <div
                        key={pm.method}
                        className="space-y-1.5 animate-fade-up"
                        style={{ animationDelay: `${320 + idx * 45}ms` }}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-gf-text">
                            {pm.method}{' '}
                            <span className="font-normal text-gf-text-secondary">({pm.count})</span>
                          </span>
                          <span className="font-extrabold text-gf-text tabular-nums">
                            {currency}{pm.amount.toLocaleString('en-IN')}{' '}
                            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              {pm.sharePercent}%
                            </span>
                          </span>
                        </div>
                        <div className="w-full bg-gf-muted h-2 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-navy-800 dark:bg-emerald-500 transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                            style={{
                              width: barsReady ? `${Math.min(100, pm.sharePercent)}%` : '0%',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
