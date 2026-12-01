import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  PlusCircle,
  Target,
  Landmark,
  Compass,
  Calendar,
  AlertTriangle,
  CreditCard,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { Skeleton } from '../ui/Skeleton';
import { api } from '../../services/api';
import { DashboardData } from '../../types';
import { NavTab } from '../layout/Navbar';
import { useCountUp } from '../../hooks/useCountUp';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useChartTheme, renderPiePercentLabel } from '../../hooks/useChartTheme';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

interface DashboardViewProps {
  refreshTrigger?: number;
  onNavigate: (tab: NavTab) => void;
  onOpenAddExpense: () => void;
  onOpenAddGoal: () => void;
}

interface DashboardTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: { fill?: string };
  }>;
  label?: string;
  currency: string;
}

const DashboardChartTooltip: React.FC<DashboardTooltipProps> = ({
  active,
  payload,
  label,
  currency,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-navy-950/95 dark:bg-gf-elevated/95 backdrop-blur-md text-white rounded-xl border border-white/10 dark:border-gf-border shadow-elevated px-3.5 py-2.5 text-xs space-y-1.5 animate-alert-enter">
      {label && (
        <p className="font-bold text-slate-200 border-b border-white/10 dark:border-gf-border pb-1">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-200">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: entry.color || entry.payload?.fill || '#10B981',
                }}
              />
              {entry.name}
            </span>
            <span className="font-extrabold tabular-nums text-white">
              {currency}{Number(entry.value ?? 0).toLocaleString('en-IN')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6 sm:space-y-8 animate-fade-in" aria-busy="true" aria-label="Loading dashboard">
    <div className="h-36 rounded-2xl bg-navy-900/90 dark:bg-gf-card border border-transparent dark:border-gf-border p-5 sm:p-8 flex items-center justify-between">
      <div className="space-y-3 w-2/3">
        <Skeleton className="h-4 w-40 opacity-25" rounded="full" />
        <Skeleton className="h-7 w-64 opacity-35" />
        <Skeleton className="h-3.5 w-80 max-w-full opacity-20" />
      </div>
      <div className="hidden sm:flex gap-2">
        <Skeleton className="h-9 w-28 opacity-40" rounded="xl" />
        <Skeleton className="h-9 w-24 opacity-25" rounded="xl" />
      </div>
    </div>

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
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-3 w-40" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 h-80 bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card">
        <Skeleton className="h-4 w-40 mb-6" />
        <div className="h-52 w-52 mx-auto rounded-full border-[22px] border-gf-muted skeleton-shimmer" />
      </div>
      <div className="lg:col-span-7 h-80 bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card">
        <Skeleton className="h-4 w-48 mb-6" />
        <div className="h-56 flex items-end justify-around gap-4 pt-6">
          {[45, 70, 55, 85, 60, 75].map((h, idx) => (
            <div
              key={idx}
              className="w-10 rounded-t-lg skeleton-shimmer"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 h-56 bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-3">
        <Skeleton className="h-4 w-44 mb-2" />
        <Skeleton className="h-14 w-full" rounded="xl" />
        <Skeleton className="h-14 w-full" rounded="xl" />
      </div>
      <div className="lg:col-span-7 h-56 bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-3">
        <Skeleton className="h-4 w-44 mb-2" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between py-1">
            <div className="flex items-center gap-3">
              <Skeleton className="w-9 h-9" rounded="xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-2.5 w-24" />
              </div>
            </div>
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const DashboardView: React.FC<DashboardViewProps> = ({
  refreshTrigger = 0,
  onNavigate,
  onOpenAddExpense,
  onOpenAddGoal,
}) => {
  const reducedMotion = useReducedMotion();
  const chartTheme = useChartTheme();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progressReady, setProgressReady] = useState(false);

  const loadDashboard = async (showSkeleton = false) => {
    try {
      if (showSkeleton) {
        setLoading(true);
        setProgressReady(false);
      }
      setError(null);
      const res = await api.getDashboard();
      if (res.success) {
        setData(res);
      }
    } catch (err: any) {
      console.error('Dashboard load error:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(data === null);
  }, [refreshTrigger]);

  // Trigger smooth progress bar fill from 0% after dashboard data paints
  useEffect(() => {
    if (!loading && data) {
      const raf = window.requestAnimationFrame(() => {
        setProgressReady(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [loading, data]);

  const overview = data?.overview;

  // Smooth count-up animations driven strictly by real fetched figures
  const animatedIncome = useCountUp(overview?.monthlyIncome ?? 0, 700);
  const animatedSpending = useCountUp(overview?.monthlySpending ?? 0, 700);
  const animatedBalance = useCountUp(overview?.remainingBalance ?? 0, 750);
  const animatedSavingsRate = useCountUp(overview?.savingsRate ?? 0, 650);
  const animatedSavingsProgress = useCountUp(overview?.overallSavingsProgress ?? 0, 750);
  const animatedSavingsCurrent = useCountUp(overview?.totalSavingsCurrent ?? 0, 750);
  const animatedSavingsTarget = useCountUp(overview?.totalSavingsTarget ?? 0, 750);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !data || !overview) {
    return (
      <div className="max-w-2xl mx-auto my-12 animate-fade-up">
        <Alert type="danger" title="Unable to load dashboard">
          {error || 'An unexpected error occurred while loading dashboard.'}
          <div className="mt-3">
            <Button size="sm" variant="outline" onClick={() => loadDashboard(true)}>
              Retry Loading
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  const { categoryChartData, trendData, upcomingBills, budgetAlerts, recentTransactions } = data;
  const currency = data.currency || '₹';

  const incomeUtilizationPct =
    overview.monthlyIncome > 0
      ? Math.round((overview.monthlySpending / overview.monthlyIncome) * 100)
      : 0;
  const clampedGoalProgress = Math.min(100, Math.max(0, overview.overallSavingsProgress));

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome Banner & Quick Actions */}
      <section className="animate-fade-up rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 dark:from-[#172235] dark:via-[#172235] dark:to-[#111D30] text-white p-5 sm:p-8 shadow-card hover:shadow-elevated transition-shadow duration-200 relative overflow-hidden border border-navy-800/80 dark:border-gf-border">
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 -mt-12 -mr-12 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Household Overview • Current Month
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              GrihaFinance Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-navy-200 dark:text-slate-300 max-w-xl leading-relaxed">
              Monitor monthly household cash flow, category budgets, goal projections, and explore relevant government welfare schemes.
            </p>
          </div>

          {/* Quick Actions Area */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="sm"
              icon={<PlusCircle className="w-4 h-4" />}
              onClick={onOpenAddExpense}
              className="bg-emerald-500 hover:bg-emerald-400 text-white shadow-md shadow-emerald-500/25"
            >
              Add Expense
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Target className="w-4 h-4 text-emerald-300" />}
              onClick={onOpenAddGoal}
              className="bg-white/10 hover:bg-white/15 dark:bg-white/5 dark:hover:bg-white/10 text-white border-white/20 hover:border-white/30"
            >
              New Goal
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Landmark className="w-4 h-4 text-amber-300" />}
              onClick={() => onNavigate('schemes')}
              className="bg-white/10 hover:bg-white/15 dark:bg-white/5 dark:hover:bg-white/10 text-white border-white/20 hover:border-white/30"
            >
              Explore Schemes
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<Compass className="w-4 h-4 text-sky-300" />}
              onClick={() => onNavigate('planning')}
              className="bg-white/10 hover:bg-white/15 dark:bg-white/5 dark:hover:bg-white/10 text-white border-white/20 hover:border-white/30 hidden sm:inline-flex"
            >
              Plan Emergency Fund
            </Button>
          </div>
        </div>
      </section>

      {/* Budget Warnings Alert Bar */}
      {budgetAlerts.length > 0 && (
        <section className="space-y-2 animate-fade-up" style={{ animationDelay: '50ms' }}>
          {budgetAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3.5 sm:p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm transition-all duration-200 ${
                alert.isExceeded
                  ? 'bg-rose-50/85 border-rose-200 text-rose-950 dark:bg-rose-500/15 dark:border-rose-400/35 dark:text-rose-100'
                  : 'bg-amber-50/85 border-amber-200 text-amber-950 dark:bg-amber-500/15 dark:border-amber-400/35 dark:text-amber-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <AlertTriangle
                  className={`w-5 h-5 shrink-0 ${
                    alert.isExceeded ? 'text-rose-600 dark:text-gf-error' : 'text-amber-600 dark:text-gf-warning'
                  }`}
                />
                <div>
                  <span className="font-bold mr-1">{alert.category}:</span>
                  {alert.isExceeded ? (
                    <span>
                      Exceeded monthly budget by {currency}
                      {(alert.spent - alert.monthlyLimit).toLocaleString('en-IN')} ({alert.percentUsed}% used)
                    </span>
                  ) : (
                    <span>
                      Approaching limit! Spent {currency}
                      {alert.spent.toLocaleString('en-IN')} of {currency}
                      {alert.monthlyLimit.toLocaleString('en-IN')} ({alert.percentUsed}%)
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('budget')}
                className="text-xs font-bold shrink-0 hover:bg-white/70 dark:hover:bg-white/10 self-end sm:self-auto"
              >
                Review Budget &rarr;
              </Button>
            </div>
          ))}
        </section>
      )}

      {/* Top 4 Staggered KPI Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Income Card */}
        <Card hoverable className="group animate-fade-up" style={{ animationDelay: '60ms' }}>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                Monthly Income
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <h3 className="text-2xl font-extrabold text-gf-text tabular-nums">
                {currency}{animatedIncome.toLocaleString('en-IN')}
              </h3>
              <p className="text-xs text-gf-text-secondary mt-1 flex items-center gap-1">
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center">
                  Active
                </span>{' '}
                Household inflows this month
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Expenses Card */}
        <Card hoverable className="group animate-fade-up" style={{ animationDelay: '120ms' }}>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                Monthly Spending
              </span>
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <h3 className="text-2xl font-extrabold text-gf-text tabular-nums">
                {currency}{animatedSpending.toLocaleString('en-IN')}
              </h3>
              <div className="w-full bg-gf-muted h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    incomeUtilizationPct > 90
                      ? 'bg-rose-500'
                      : incomeUtilizationPct > 75
                      ? 'bg-amber-500'
                      : 'bg-navy-800 dark:bg-emerald-500'
                  }`}
                  style={{ width: progressReady ? `${Math.min(100, incomeUtilizationPct)}%` : '0%' }}
                />
              </div>
              <p className="text-xs text-gf-text-secondary mt-1.5">
                {overview.monthlyIncome > 0
                  ? `${incomeUtilizationPct}% of monthly income`
                  : 'Tracked this month'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Remaining Balance */}
        <Card hoverable className="group animate-fade-up" style={{ animationDelay: '180ms' }}>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                Remaining Balance
              </span>
              <div className="w-8 h-8 rounded-lg bg-navy-50 text-navy-700 dark:bg-sky-500/15 dark:text-sky-400 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <h3
                className={`text-2xl font-extrabold tabular-nums ${
                  overview.remainingBalance >= 0 ? 'text-gf-text' : 'text-gf-error'
                }`}
              >
                {overview.remainingBalance < 0 ? '-' : ''}
                {currency}{Math.abs(animatedBalance).toLocaleString('en-IN')}
              </h3>
              <p className="text-xs text-gf-text-secondary mt-1">
                <span
                  className={`font-semibold ${
                    overview.savingsRate >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-gf-error'
                  }`}
                >
                  {animatedSavingsRate}%
                </span>{' '}
                net monthly savings rate
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Savings Goals Progress */}
        <Card hoverable className="group animate-fade-up" style={{ animationDelay: '240ms' }}>
          <CardContent className="pt-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                Savings Goals
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <PiggyBank className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5">
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl font-extrabold text-gf-text tabular-nums">
                  {animatedSavingsProgress}%
                </h3>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-200/70 dark:border-emerald-500/30">
                  {overview.activeGoalsCount} Goals Active
                </span>
              </div>
              <div className="w-full bg-gf-muted h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div
                  className="bg-gf-accent h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: progressReady ? `${clampedGoalProgress}%` : '0%' }}
                />
              </div>
              <p className="text-[11px] text-gf-text-secondary mt-1.5 truncate tabular-nums">
                Saved {currency}{animatedSavingsCurrent.toLocaleString('en-IN')} of {currency}
                {animatedSavingsTarget.toLocaleString('en-IN')}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Charts Section: Category Spending + Income vs Expense Trends */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Spending Donut Chart */}
        <Card
          hoverable
          className="lg:col-span-5 flex flex-col animate-fade-up"
          style={{ animationDelay: '260ms' }}
        >
          <CardHeader>
            <div>
              <CardTitle>Spending by Category</CardTitle>
              <CardDescription>Breakdown of expenses for the current month</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('budget')} className="text-xs font-bold">
              Budgets &rarr;
            </Button>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {categoryChartData.length === 0 ? (
              <div className="py-12 text-center text-xs text-gf-text-secondary">
                No expense transactions recorded yet this month.
              </div>
            ) : (
              <>
                <div className={`h-64 w-full ${chartTheme.plotContainerClass}`}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        dataKey="amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={3}
                        stroke={chartTheme.pieStroke}
                        strokeWidth={2}
                        labelLine={false}
                        label={(props) => renderPiePercentLabel(props, chartTheme.labelColor)}
                        isAnimationActive={!reducedMotion}
                        animationBegin={150}
                        animationDuration={800}
                        animationEasing="ease-out"
                      >
                        {categoryChartData.map((_entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={chartTheme.piePalette[index % chartTheme.piePalette.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        animationDuration={150}
                        animationEasing="ease-out"
                        content={<DashboardChartTooltip currency={currency} />}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-gf-border">
                  {categoryChartData.slice(0, 6).map((item, idx) => (
                    <div
                      key={item.category}
                      className="flex items-center gap-2 text-xs py-1 px-1.5 rounded-lg hover:bg-gf-muted transition-colors"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: chartTheme.piePalette[idx % chartTheme.piePalette.length] }}
                      />
                      <span className="truncate text-gf-text-secondary font-medium">{item.category}:</span>
                      <span className="font-bold text-gf-text ml-auto tabular-nums">
                        {currency}{item.amount >= 1000 ? `${(item.amount / 1000).toFixed(1)}k` : item.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 6-Month Income vs Expenses Comparison Bar Chart */}
        <Card
          hoverable
          className="lg:col-span-7 flex flex-col animate-fade-up"
          style={{ animationDelay: '300ms' }}
        >
          <CardHeader>
            <div>
              <CardTitle>Income vs Expenses Trend</CardTitle>
              <CardDescription>Six-month historical comparison and savings buffer</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs shrink-0 whitespace-nowrap">
              <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary whitespace-nowrap">
                <span
                  className="w-3 h-3 rounded inline-block shrink-0"
                  style={{ backgroundColor: chartTheme.accent }}
                />{' '}
                Income
              </span>
              <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary whitespace-nowrap">
                <span
                  className="w-3 h-3 rounded inline-block shrink-0"
                  style={{ backgroundColor: chartTheme.error }}
                />{' '}
                Expenses
              </span>
            </div>
          </CardHeader>
          <CardContent className="flex-1">
            <div className={`h-72 w-full ${chartTheme.plotContainerClass}`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 15, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTheme.gridStroke} />
                  <XAxis
                    dataKey="monthName"
                    tick={{ fill: chartTheme.tickColor, fontSize: 12 }}
                    axisLine={{ stroke: chartTheme.axisStroke }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: chartTheme.tickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `${currency}${val >= 1000 ? `${val / 1000}k` : val}`}
                  />
                  <Tooltip
                    cursor={{ fill: chartTheme.cursorFill }}
                    animationDuration={150}
                    animationEasing="ease-out"
                    content={<DashboardChartTooltip currency={currency} />}
                  />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill={chartTheme.accent}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={!reducedMotion}
                    animationBegin={180}
                    animationDuration={800}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill={chartTheme.error}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                    isAnimationActive={!reducedMotion}
                    animationBegin={280}
                    animationDuration={800}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Bottom Grid: Upcoming Bills & Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Bills (30 days) */}
        <Card hoverable className="lg:col-span-5 animate-fade-up" style={{ animationDelay: '340ms' }}>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gf-accent" />
                Upcoming Household Bills
              </CardTitle>
              <CardDescription>Scheduled utilities, EMIs & recurring payments</CardDescription>
            </div>
            <Badge variant="neutral" size="sm">Next 30 Days</Badge>
          </CardHeader>
          <CardContent>
            {upcomingBills.length === 0 ? (
              <div className="py-8 text-center text-xs text-gf-text-secondary">
                No upcoming bills scheduled in the next 30 days.
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingBills.map((bill, idx) => {
                  const billDate = new Date(bill.date);
                  const diffDays = Math.ceil((billDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return (
                    <div
                      key={bill.id}
                      className="p-3 rounded-xl border border-gf-border bg-gf-muted/50 flex items-center justify-between hover:border-gf-accent/35 hover:bg-gf-muted transition-all duration-150 animate-fade-up"
                      style={{ animationDelay: `${340 + idx * 45}ms` }}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-bold text-gf-text truncate">{bill.description}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[11px] text-gf-text-secondary">{bill.category}</span>
                          <span className="text-[10px] text-gf-text-secondary/60">•</span>
                          <span className="text-[11px] text-gf-text-secondary">{bill.paymentMethod}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-extrabold text-gf-text tabular-nums">
                          {currency}{bill.amount.toLocaleString('en-IN')}
                        </span>
                        <div>
                          <Badge
                            variant={diffDays <= 5 ? 'rose' : diffDays <= 12 ? 'amber' : 'neutral'}
                            size="sm"
                          >
                            {diffDays <= 0 ? 'Due Today' : `Due in ${diffDays}d`}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Household Transactions (Staggered Entrance) */}
        <Card hoverable className="lg:col-span-7 animate-fade-up" style={{ animationDelay: '380ms' }}>
          <CardHeader>
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest recorded income and expenses</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('budget')} className="text-xs font-bold">
              View All Spends &rarr;
            </Button>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center text-xs text-gf-text-secondary">
                No transactions found. Click "Add Expense" to get started.
              </div>
            ) : (
              <div className="divide-y divide-gf-border/70">
                {recentTransactions.map((tx, idx) => {
                  const isIncome = tx.type === 'INCOME';
                  return (
                    <div
                      key={tx.id}
                      className="py-3 px-2 -mx-2 rounded-xl flex items-center justify-between first:pt-2 last:pb-2 hover:bg-gf-muted/65 transition-colors duration-150 animate-fade-up"
                      style={{ animationDelay: `${340 + idx * 50}ms` }}
                    >
                      <div className="flex items-center gap-3 min-w-0 pr-2">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 ${
                            isIncome
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-500/30'
                              : 'bg-gf-muted text-gf-text-secondary border border-gf-border/80'
                          }`}
                        >
                          {isIncome ? <TrendingUp className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-gf-text truncate">{tx.description}</p>
                          <p className="text-[11px] text-gf-text-secondary truncate">
                            {tx.category} • {new Date(tx.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} • {tx.paymentMethod}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`text-sm font-extrabold tabular-nums ${
                            isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-gf-text'
                          }`}
                        >
                          {isIncome ? '+' : '-'}{currency}{tx.amount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Government Schemes Spotlight Banner */}
      <section
        className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-emerald-950 dark:from-[#172235] dark:via-[#142338] dark:to-[#0F2A26] text-white shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200 border border-navy-800 dark:border-gf-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fade-up"
        style={{ animationDelay: '420ms' }}
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/20">
            <Landmark className="w-3.5 h-3.5" /> Household Welfare Discovery
          </div>
          <h3 className="text-lg font-bold text-white">Discover Government Subsidies & Small Savings</h3>
          <p className="text-xs text-navy-200 dark:text-slate-300 max-w-2xl leading-relaxed">
            Explore curated household programs like PM Surya Ghar Rooftop Solar, Sukanya Samriddhi Yojana, and Ayushman Bharat in the scheme directory.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => onNavigate('schemes')}
          className="shrink-0 bg-emerald-500 hover:bg-emerald-400 text-white shadow-md shadow-emerald-500/20"
        >
          Explore Scheme Directory
        </Button>
      </section>
    </div>
  );
};
