import React, { useState, useEffect } from 'react';
import {
  Wallet,
  PlusCircle,
  AlertTriangle,
  Search,
  Trash2,
  Edit2,
  Layers,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  RotateCcw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Budget, Transaction } from '../../types';
import { SetBudgetModal } from './SetBudgetModal';
import { TransactionModal } from './TransactionModal';
import { getCategoryVisual } from './categoryIcons';
import { useCountUp } from '../../hooks/useCountUp';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useChartTheme } from '../../hooks/useChartTheme';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type BudgetStatusFilter = 'ALL' | 'NORMAL' | 'WARNING' | 'EXCEEDED';

interface PendingDelete {
  kind: 'budget' | 'transaction';
  id: string;
  label: string;
}

interface BudgetViewProps {
  refreshTrigger?: number;
}

export const BudgetView: React.FC<BudgetViewProps> = ({ refreshTrigger = 0 }) => {
  const { showToast } = useToast();
  const reducedMotion = useReducedMotion();
  const chart = useChartTheme();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());

  const [activeTab, setActiveTab] = useState<'budgets' | 'transactions'>('budgets');
  const [statusFilter, setStatusFilter] = useState<BudgetStatusFilter>('ALL');

  // Budget data
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [summary, setSummary] = useState({
    totalBudgeted: 0,
    totalSpent: 0,
    totalRemaining: 0,
    overallPercentage: 0,
  });
  const [loadingBudgets, setLoadingBudgets] = useState(true);
  const [barsReady, setBarsReady] = useState(false);

  // Transaction data
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTx, setLoadingTx] = useState(false);
  const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [txPage, setTxPage] = useState(1);
  const TX_PAGE_SIZE = 10;

  // Modals
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [defaultTxType, setDefaultTxType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');

  // Delete confirmation
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch budgets for current month
  const fetchBudgets = async () => {
    try {
      setLoadingBudgets(true);
      setBarsReady(false);
      const res = await api.getBudgets(selectedMonth, selectedYear);
      if (res.success) {
        setBudgets(res.budgets);
        setSummary(res.summary);
      }
    } catch (err: any) {
      console.error('Fetch budgets error:', err);
      showToast('error', err.message || 'Unable to load monthly budgets.');
    } finally {
      setLoadingBudgets(false);
    }
  };

  // Fetch transactions
  const fetchTransactions = async (overrideSearch?: string) => {
    try {
      setLoadingTx(true);
      const res = await api.getTransactions({
        type: filterType,
        category: filterCategory,
        month: selectedMonth,
        year: selectedYear,
        search: overrideSearch !== undefined ? overrideSearch : searchQuery,
      });
      if (res.success) {
        setTransactions(res.transactions);
        setTxPage(1);
      }
    } catch (err: any) {
      console.error('Fetch transactions error:', err);
      showToast('error', err.message || 'Unable to load transactions.');
    } finally {
      setLoadingTx(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
    fetchTransactions();
  }, [selectedMonth, selectedYear, filterType, filterCategory, refreshTrigger]);

  // Smooth progress bar fill once budget data renders
  useEffect(() => {
    if (!loadingBudgets) {
      const raf = window.requestAnimationFrame(() => {
        setBarsReady(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [loadingBudgets, budgets, statusFilter, activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTransactions();
  };

  const handleResetTxFilters = () => {
    const typeAndCatAlreadyAll = filterType === 'ALL' && filterCategory === 'ALL';
    setFilterType('ALL');
    setFilterCategory('ALL');
    setSearchQuery('');
    if (typeAndCatAlreadyAll) {
      fetchTransactions('');
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      if (pendingDelete.kind === 'budget') {
        await api.deleteBudget(pendingDelete.id);
        showToast('success', `Removed budget for ${pendingDelete.label}.`);
        await fetchBudgets();
      } else {
        await api.deleteTransaction(pendingDelete.id);
        showToast('success', `Deleted "${pendingDelete.label}".`);
        await Promise.all([fetchTransactions(), fetchBudgets()]);
      }
      setPendingDelete(null);
    } catch (err: any) {
      showToast('error', err.message || 'Delete operation failed.');
    } finally {
      setDeleting(false);
    }
  };

  // Month navigation
  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // Animated summary totals based on real fetched data
  const animatedTotalBudgeted = useCountUp(summary.totalBudgeted, 650);
  const animatedTotalSpent = useCountUp(summary.totalSpent, 650);
  const animatedTotalRemaining = useCountUp(summary.totalRemaining, 650);
  const animatedOverallPct = useCountUp(summary.overallPercentage, 650);

  // Filter budgets by status pill
  const filteredBudgets =
    statusFilter === 'ALL'
      ? budgets
      : budgets.filter((b) => b.alertStatus === statusFilter);

  const statusCounts = {
    ALL: budgets.length,
    NORMAL: budgets.filter((b) => b.alertStatus === 'NORMAL').length,
    WARNING: budgets.filter((b) => b.alertStatus === 'WARNING').length,
    EXCEEDED: budgets.filter((b) => b.alertStatus === 'EXCEEDED').length,
  };

  // Real data for Budget Limit vs Actual Spending chart
  const budgetChartData = filteredBudgets.map((b) => ({
    name: b.category.split(' & ')[0],
    fullCategory: b.category,
    limit: Math.round(b.monthlyLimit),
    spent: Math.round(b.spent),
  }));

  const hasActiveTxFilters =
    filterType !== 'ALL' || filterCategory !== 'ALL' || searchQuery.trim() !== '';

  const totalTxPages = Math.max(1, Math.ceil(transactions.length / TX_PAGE_SIZE));
  const safeTxPage = Math.min(txPage, totalTxPages);
  const txStartIndex = (safeTxPage - 1) * TX_PAGE_SIZE;
  const paginatedTransactions = transactions.slice(txStartIndex, txStartIndex + TX_PAGE_SIZE);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gf-text tracking-tight">
            Household Budget & Spends
          </h1>
          <p className="text-xs sm:text-sm text-gf-text-secondary mt-1">
            Allocate category ceilings, track expenses in real-time, and get early limit warnings.
          </p>
        </div>

        {/* Month Selector & Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center bg-gf-card border border-gf-border rounded-xl p-1 shadow-subtle">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-gf-text-secondary hover:bg-gf-muted hover:text-gf-text transition-colors active:scale-95"
              title="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span
              key={`${selectedMonth}-${selectedYear}`}
              className="px-3 text-xs sm:text-sm font-bold text-gf-text min-w-[124px] text-center animate-fade-in"
            >
              {monthNames[selectedMonth - 1]} {selectedYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-gf-text-secondary hover:bg-gf-muted hover:text-gf-text transition-colors active:scale-95"
              title="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditingBudget(null);
              setBudgetModalOpen(true);
            }}
            icon={<Layers className="w-4 h-4" />}
          >
            Set Category Budget
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingTx(null);
              setDefaultTxType('EXPENSE');
              setTxModalOpen(true);
            }}
            icon={<PlusCircle className="w-4 h-4" />}
          >
            Add Record
          </Button>
        </div>
      </div>

      {/* Monthly Budget Summary Banner */}
      <Card
        hoverable
        className="bg-gradient-to-br from-white via-white to-slate-50 dark:from-[#172235] dark:via-[#172235] dark:to-[#111D30] border-gf-border animate-fade-up"
        style={{ animationDelay: '60ms' }}
      >
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-gf-border">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                Total Budgeted Limit
              </span>
              <p className="text-2xl font-extrabold text-gf-text mt-1 tabular-nums">
                ₹{animatedTotalBudgeted.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-gf-text-secondary mt-0.5">
                Across {budgets.length} assigned categories
              </p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                Actual Spent So Far
              </span>
              <p className="text-2xl font-extrabold text-gf-text mt-1 tabular-nums">
                ₹{animatedTotalSpent.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-gf-text-secondary mt-0.5 tabular-nums">
                {animatedOverallPct}% of monthly limit used
              </p>
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                Remaining Monthly Cushion
              </span>
              <p
                className={`text-2xl font-extrabold mt-1 tabular-nums ${
                  summary.totalRemaining > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                ₹{animatedTotalRemaining.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-gf-text-secondary mt-0.5">
                {summary.totalRemaining > 0 ? 'Healthy headroom' : 'Over total allocated budget'}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-gf-text-secondary">Monthly Budget Burn Rate</span>
              <span
                className={`tabular-nums ${
                  summary.overallPercentage > 100
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-gf-text'
                }`}
              >
                {animatedOverallPct}%
              </span>
            </div>
            <div className="w-full bg-gf-muted h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  summary.overallPercentage > 100
                    ? 'bg-rose-600 dark:bg-rose-500'
                    : summary.overallPercentage >= 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-600 dark:bg-emerald-500'
                }`}
                style={{
                  width: barsReady ? `${Math.min(100, summary.overallPercentage)}%` : '0%',
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Animated Tabs Switcher: Category Budgets vs Transaction Records */}
      <div className="flex items-center border-b border-gf-border gap-2">
        <button
          onClick={() => setActiveTab('budgets')}
          className={`relative py-3 px-5 text-sm font-bold transition-colors duration-200 ${
            activeTab === 'budgets'
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-gf-text-secondary hover:text-gf-text'
          }`}
        >
          Category Budgets ({budgets.length})
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gf-accent transition-transform duration-200 origin-left ${
              activeTab === 'budgets' ? 'scale-x-100' : 'scale-x-0'
            }`}
          />
        </button>
        <button
          onClick={() => setActiveTab('transactions')}
          className={`relative py-3 px-5 text-sm font-bold transition-colors duration-200 ${
            activeTab === 'transactions'
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-gf-text-secondary hover:text-gf-text'
          }`}
        >
          Transaction Records ({transactions.length})
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gf-accent transition-transform duration-200 origin-left ${
              activeTab === 'transactions' ? 'scale-x-100' : 'scale-x-0'
            }`}
          />
        </button>
      </div>

      {/* TAB 1: Category Budgets Grid & Comparison Chart */}
      {activeTab === 'budgets' && (
        <div key={`budgets-tab-${selectedMonth}-${selectedYear}`} className="space-y-6 animate-fade-up">
          {/* Status Filter Pills */}
          {budgets.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'ALL', label: 'All Categories' },
                    { id: 'NORMAL', label: 'On Track' },
                    { id: 'WARNING', label: 'Approaching' },
                    { id: 'EXCEEDED', label: 'Exceeded' },
                  ] as Array<{ id: BudgetStatusFilter; label: string }>
                ).map((pill) => {
                  const isActive = statusFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      onClick={() => setStatusFilter(pill.id)}
                      className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-all duration-200 active:scale-95 ${
                        isActive
                          ? 'bg-navy-900 dark:bg-emerald-600 text-white shadow-sm'
                          : 'bg-gf-card border border-gf-border text-gf-text-secondary hover:bg-gf-muted hover:text-gf-text'
                      }`}
                    >
                      {pill.label} ({statusCounts[pill.id]})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {loadingBudgets ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-gf-card rounded-2xl border border-gf-border p-5 shadow-card space-y-4 animate-fade-up"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  <div className="flex justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-5 w-16" rounded="md" />
                  </div>
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-2 w-full" rounded="full" />
                </div>
              ))}
            </div>
          ) : budgets.length === 0 ? (
            <div className="text-center py-12 bg-gf-card rounded-2xl border border-gf-border p-8 animate-fade-up shadow-card">
              <Wallet className="w-10 h-10 text-gf-text-secondary/60 mx-auto mb-3" />
              <h3 className="text-base font-bold text-gf-text">
                No category budgets defined for this month
              </h3>
              <p className="text-xs text-gf-text-secondary max-w-sm mx-auto mt-1 mb-4">
                Setting limits for Groceries, Rent, and Utilities helps keep household finances on track.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setEditingBudget(null);
                  setBudgetModalOpen(true);
                }}
              >
                Set First Category Budget
              </Button>
            </div>
          ) : (
            <>
              {/* Animated Budget Comparison Bar Chart */}
              {budgetChartData.length > 0 && (
                <Card hoverable className="animate-fade-up">
                  <CardHeader>
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-gf-accent" />
                        Budget Limit vs. Actual Spending
                      </CardTitle>
                      <CardDescription>
                        Category-by-category comparison for {monthNames[selectedMonth - 1]} {selectedYear}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary">
                        <span
                          className="w-3 h-3 rounded inline-block"
                          style={{ backgroundColor: chart.neutralSeries }}
                        />{' '}
                        Limit
                      </span>
                      <span className="flex items-center gap-1.5 font-medium text-gf-text-secondary">
                        <span
                          className="w-3 h-3 rounded inline-block"
                          style={{ backgroundColor: chart.accent }}
                        />{' '}
                        Spent
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className={`h-64 w-full ${chart.plotContainerClass}`}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          key={`budget-chart-${selectedMonth}-${selectedYear}-${statusFilter}`}
                          data={budgetChartData}
                          margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chart.gridStroke} />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: chart.tickColor, fontSize: 11 }}
                            axisLine={{ stroke: chart.axisStroke }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: chart.tickColor, fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(val) => `₹${val >= 1000 ? `${val / 1000}k` : val}`}
                          />
                          <Tooltip
                            cursor={{ fill: chart.cursorFill }}
                            animationDuration={150}
                            animationEasing="ease-out"
                            formatter={(val: number, name: string) => [
                              `₹${val.toLocaleString('en-IN')}`,
                              name,
                            ]}
                            labelFormatter={(_label, payload) =>
                              payload?.[0]?.payload?.fullCategory || _label
                            }
                            contentStyle={chart.tooltipStyle}
                            labelStyle={chart.tooltipLabelStyle}
                            itemStyle={chart.tooltipItemStyle}
                          />
                          <Bar
                            dataKey="limit"
                            name="Monthly Limit"
                            fill={chart.neutralSeries}
                            radius={[6, 6, 0, 0]}
                            maxBarSize={26}
                            isAnimationActive={!reducedMotion}
                            animationBegin={80}
                            animationDuration={750}
                            animationEasing="ease-out"
                          />
                          <Bar
                            dataKey="spent"
                            name="Actual Spent"
                            fill={chart.accent}
                            radius={[6, 6, 0, 0]}
                            maxBarSize={26}
                            isAnimationActive={!reducedMotion}
                            animationBegin={180}
                            animationDuration={750}
                            animationEasing="ease-out"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Filtered Category Cards */}
              {filteredBudgets.length === 0 ? (
                <div className="text-center py-10 bg-gf-card rounded-2xl border border-gf-border p-6 animate-fade-up">
                  <p className="text-xs sm:text-sm font-semibold text-gf-text-secondary">
                    No category budgets match the "{statusFilter.toLowerCase()}" filter.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStatusFilter('ALL')}
                    className="mt-3"
                  >
                    Show All Categories
                  </Button>
                </div>
              ) : (
                <div
                  key={`budget-grid-${statusFilter}-${selectedMonth}-${selectedYear}`}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
                >
                  {filteredBudgets.map((b, idx) => {
                    const isExceeded = b.alertStatus === 'EXCEEDED';
                    const isWarning = b.alertStatus === 'WARNING';
                    const visual = getCategoryVisual(b.category, 'EXPENSE');

                    return (
                      <Card
                        key={b.id}
                        hoverable
                        className={`group flex flex-col justify-between overflow-hidden animate-fade-up ${
                          isExceeded
                            ? 'border-rose-300 dark:border-rose-500/40 ring-1 ring-rose-500/15'
                            : isWarning
                            ? 'border-amber-300 dark:border-amber-500/40 ring-1 ring-amber-500/15'
                            : 'border-gf-border'
                        }`}
                        style={{ animationDelay: `${idx * 45}ms` }}
                      >
                        {/* Subtle Top Status Accent Strip */}
                        <div
                          className={`h-1 w-full transition-colors duration-300 ${
                            isExceeded
                              ? 'bg-rose-500'
                              : isWarning
                              ? 'bg-amber-500'
                              : 'bg-emerald-600 dark:bg-emerald-500'
                          }`}
                        />

                        <CardHeader className="pb-2">
                          <div className="flex items-start gap-3 min-w-0">
                            <div
                              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${visual.bgClass} ${visual.textClass}`}
                            >
                              {visual.icon}
                            </div>
                            <div className="min-w-0">
                              <CardTitle className="text-base truncate">{b.category}</CardTitle>
                              <CardDescription>
                                Warning at {b.alertThreshold}% of ceiling
                              </CardDescription>
                            </div>
                          </div>
                          <div className="shrink-0">
                            <Badge
                              variant={isExceeded ? 'rose' : isWarning ? 'amber' : 'emerald'}
                              size="sm"
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isExceeded
                                    ? 'bg-rose-600 dark:bg-rose-400 animate-pulse'
                                    : isWarning
                                    ? 'bg-amber-600 dark:bg-amber-400 animate-pulse'
                                    : 'bg-emerald-600 dark:bg-emerald-400'
                                }`}
                              />
                              {isExceeded ? 'Exceeded' : isWarning ? 'Approaching' : 'On Track'}
                            </Badge>
                          </div>
                        </CardHeader>

                        <CardContent className="space-y-3 pt-2">
                          <div className="flex items-baseline justify-between">
                            <div>
                              <span className="text-xs text-gf-text-secondary">Spent:</span>
                              <p className="text-lg font-bold text-gf-text tabular-nums">
                                ₹{b.spent.toLocaleString('en-IN')}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-xs text-gf-text-secondary">Ceiling:</span>
                              <p className="text-lg font-bold text-gf-text tabular-nums">
                                ₹{b.monthlyLimit.toLocaleString('en-IN')}
                              </p>
                            </div>
                          </div>

                          {/* Smooth Animated Category Progress Bar */}
                          <div>
                            <div className="w-full bg-gf-muted h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                  isExceeded
                                    ? 'bg-rose-600 dark:bg-rose-500'
                                    : isWarning
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-600 dark:bg-emerald-500'
                                }`}
                                style={{
                                  width: barsReady ? `${Math.min(100, b.percentUsed)}%` : '0%',
                                }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-semibold mt-1.5 tabular-nums">
                              <span
                                className={
                                  isExceeded
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-gf-text-secondary'
                                }
                              >
                                {b.percentUsed}% consumed
                              </span>
                              <span className="text-gf-text-secondary">
                                {b.remaining > 0
                                  ? `₹${b.remaining.toLocaleString('en-IN')} remaining`
                                  : `₹${(b.spent - b.monthlyLimit).toLocaleString('en-IN')} over limit`}
                              </span>
                            </div>
                          </div>

                          {/* Subtle Status Callout */}
                          {(isExceeded || isWarning) && (
                            <div
                              className={`p-2 rounded-lg text-[11px] font-medium flex items-center gap-1.5 animate-fade-in ${
                                isExceeded
                                  ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-500/30'
                                  : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-500/30'
                              }`}
                            >
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {isExceeded
                                  ? `Exceeded by ₹${(b.spent - b.monthlyLimit).toLocaleString('en-IN')}`
                                  : `Approaching ceiling (${b.percentUsed}%)`}
                              </span>
                            </div>
                          )}
                        </CardContent>

                        <div className="px-5 py-3 border-t border-gf-border flex items-center justify-end gap-2 bg-gf-muted/40 rounded-b-2xl">
                          <button
                            onClick={() => {
                              setEditingBudget(b);
                              setBudgetModalOpen(true);
                            }}
                            className="p-1.5 text-gf-text-secondary hover:text-gf-text rounded-lg hover:bg-gf-muted transition-all duration-150 hover:scale-105 active:scale-95"
                            title="Edit Limit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              setPendingDelete({ kind: 'budget', id: b.id, label: b.category })
                            }
                            className="p-1.5 text-gf-text-secondary hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-all duration-150 hover:scale-105 active:scale-95"
                            title="Delete Budget"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: Transaction Records Table & Search */}
      {activeTab === 'transactions' && (
        <div className="space-y-4 animate-fade-up">
          {/* Filters Bar */}
          <div className="bg-gf-card p-4 rounded-2xl border border-gf-border shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 group">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-gf-text-secondary transition-colors group-focus-within:text-gf-accent" />
              <input
                type="text"
                placeholder="Search transactions by merchant, description or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-gf-border bg-gf-secondary text-gf-text placeholder:text-gf-text-secondary/75 hover:border-gf-text-secondary/50 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
              />
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="text-xs rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2 px-3 bg-gf-secondary text-gf-text font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
              >
                <option value="ALL">All Flow</option>
                <option value="EXPENSE">Expenses Only</option>
                <option value="INCOME">Income Only</option>
              </select>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-xs rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2 px-3 bg-gf-secondary text-gf-text font-semibold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent max-w-[170px] truncate"
              >
                <option value="ALL">All Categories</option>
                <option value="Housing & Rent">Housing & Rent</option>
                <option value="Groceries & Essentials">Groceries & Essentials</option>
                <option value="Utilities & Bills">Utilities & Bills</option>
                <option value="Healthcare & Medical">Healthcare & Medical</option>
                <option value="Education & Children">Education & Children</option>
                <option value="Transport & Fuel">Transport & Fuel</option>
                <option value="Discretionary & Leisure">Discretionary & Leisure</option>
                <option value="Salary">Salary</option>
                <option value="Investment & Savings">Investment & Savings</option>
              </select>

              {hasActiveTxFilters && (
                <button
                  type="button"
                  onClick={handleResetTxFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gf-text-secondary hover:text-gf-text px-2.5 py-2 rounded-xl bg-gf-muted hover:bg-gf-border/60 transition-all duration-150 active:scale-95 animate-fade-in"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Table Container */}
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {loadingTx ? (
                <div className="divide-y divide-gf-border" aria-busy="true" aria-label="Loading transactions table">
                  <div className="bg-gf-muted/90 dark:bg-gf-secondary px-4 sm:px-6 py-3 flex items-center justify-between border-b border-gf-border">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center justify-between px-4 sm:px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-9 h-9" rounded="xl" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-44" />
                          <Skeleton className="h-2.5 w-28" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : transactions.length === 0 ? (
                <div className="py-12 px-4 text-center animate-fade-in">
                  <Wallet className="w-9 h-9 text-gf-text-secondary/50 mx-auto mb-2.5" />
                  <p className="text-sm font-bold text-gf-text">
                    No transaction records matched the chosen filters
                  </p>
                  <p className="text-xs text-gf-text-secondary mt-1 mb-4">
                    Try another month, clear your search query, or add a new household record.
                  </p>
                  {hasActiveTxFilters && (
                    <Button variant="outline" size="sm" onClick={handleResetTxFilters}>
                      Reset Filters
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <div
                    key={`tx-list-${filterType}-${filterCategory}-${selectedMonth}-${selectedYear}-${safeTxPage}`}
                    className="overflow-x-auto animate-fade-in"
                  >
                    <table className="w-full text-left text-xs sm:text-sm bg-gf-card">
                      <thead className="bg-gf-muted/90 dark:bg-gf-secondary text-gf-text-secondary text-[11px] uppercase tracking-wider font-bold border-b border-gf-border">
                        <tr>
                          <th className="py-3 px-3 whitespace-nowrap">Date</th>
                          <th className="py-3 px-3">Description</th>
                          <th className="py-3 px-3 whitespace-nowrap">Category</th>
                          <th className="py-3 px-3 whitespace-nowrap">Method</th>
                          <th className="py-3 px-3 text-right whitespace-nowrap">Amount</th>
                          <th className="py-3 px-3 text-right whitespace-nowrap">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gf-border text-gf-text">
                        {paginatedTransactions.map((tx, idx) => {
                          const isIncome = tx.type === 'INCOME';
                          const visual = getCategoryVisual(tx.category, tx.type);

                          return (
                            <tr
                              key={tx.id}
                              className="group hover:bg-gf-muted/70 dark:hover:bg-gf-elevated/75 transition-colors duration-150 animate-fade-up"
                              style={{ animationDelay: `${Math.min(idx, 12) * 30}ms` }}
                            >
                              <td className="py-3 px-3 whitespace-nowrap text-gf-text-secondary text-xs font-medium">
                                {new Date(tx.date).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </td>
                              <td className="py-3 px-3 font-semibold text-gf-text max-w-[165px] xl:max-w-[240px] truncate">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${visual.bgClass} ${visual.textClass}`}
                                  >
                                    {visual.icon}
                                  </span>
                                  <span className="truncate">{tx.description}</span>
                                  {tx.isRecurring && (
                                    <span className="text-[10px] bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 px-1.5 py-0.5 rounded font-bold border border-sky-200 dark:border-sky-500/30 shrink-0">
                                      Recurring
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <Badge variant="neutral" size="sm">
                                  {tx.category}
                                </Badge>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap text-xs text-gf-text-secondary">
                                {tx.paymentMethod}
                              </td>
                              <td className="py-3 px-3 text-right font-extrabold whitespace-nowrap tabular-nums">
                                <span
                                  className={
                                    isIncome
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-gf-text'
                                  }
                                >
                                  {isIncome ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => {
                                      setEditingTx(tx);
                                      setTxModalOpen(true);
                                    }}
                                    className="p-1.5 text-gf-text-secondary hover:text-gf-text rounded-lg hover:bg-gf-muted transition-all duration-150 hover:scale-105 active:scale-95"
                                    title="Edit"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setPendingDelete({
                                        kind: 'transaction',
                                        id: tx.id,
                                        label: tx.description,
                                      })
                                    }
                                    className="p-1.5 text-gf-text-secondary hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-all duration-150 hover:scale-105 active:scale-95"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="px-4 sm:px-6 py-3.5 border-t border-gf-border bg-gf-muted/40 dark:bg-gf-secondary/65 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-xs font-medium text-gf-text-secondary tabular-nums">
                      Showing{' '}
                      <span className="font-bold text-gf-text">{txStartIndex + 1}</span>
                      –
                      <span className="font-bold text-gf-text">
                        {Math.min(txStartIndex + TX_PAGE_SIZE, transactions.length)}
                      </span>{' '}
                      of <span className="font-bold text-gf-text">{transactions.length}</span>{' '}
                      transactions
                    </p>

                    <div className="flex items-center gap-1.5" role="navigation" aria-label="Transactions pagination">
                      <button
                        type="button"
                        onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                        disabled={safeTxPage <= 1}
                        aria-label="Previous page"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-gf-border bg-gf-card text-gf-text hover:bg-gf-muted disabled:opacity-40 disabled:pointer-events-none transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Prev
                      </button>

                      {Array.from({ length: totalTxPages }, (_, idx) => idx + 1).map((pageNum) => {
                        const isActive = pageNum === safeTxPage;
                        return (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setTxPage(pageNum)}
                            aria-label={`Page ${pageNum}`}
                            aria-current={isActive ? 'page' : undefined}
                            className={`min-w-[30px] h-7 px-2 text-xs font-bold rounded-lg border transition-colors tabular-nums ${
                              isActive
                                ? 'bg-gf-accent border-gf-accent text-white shadow-sm'
                                : 'bg-gf-card border-gf-border text-gf-text-secondary hover:bg-gf-muted hover:text-gf-text'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => setTxPage((p) => Math.min(totalTxPages, p + 1))}
                        disabled={safeTxPage >= totalTxPages}
                        aria-label="Next page"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-gf-border bg-gf-card text-gf-text hover:bg-gf-muted disabled:opacity-40 disabled:pointer-events-none transition-colors"
                      >
                        Next
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Set Budget Modal */}
      <SetBudgetModal
        isOpen={budgetModalOpen}
        onClose={() => setBudgetModalOpen(false)}
        onSuccess={(msg) => {
          fetchBudgets();
          if (msg) showToast('success', msg);
        }}
        initialData={editingBudget}
        currentMonth={selectedMonth}
        currentYear={selectedYear}
      />

      {/* Transaction Modal */}
      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        onSuccess={(msg) => {
          fetchTransactions();
          fetchBudgets();
          if (msg) showToast('success', msg);
        }}
        initialData={editingTx}
        defaultType={defaultTxType}
      />

      {/* Polished Delete Confirmation Modal */}
      <Modal
        isOpen={!!pendingDelete}
        onClose={() => !deleting && setPendingDelete(null)}
        title={pendingDelete?.kind === 'budget' ? 'Remove Category Budget' : 'Delete Transaction'}
        description="This action permanently updates your household records"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gf-text-secondary leading-relaxed">
            Are you sure you want to remove{' '}
            <span className="font-bold text-gf-text">"{pendingDelete?.label}"</span>?
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gf-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPendingDelete(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={confirmDelete}
              isLoading={deleting}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
