import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  PiggyBank,
  Calendar,
  TrendingUp,
  CheckCircle2,
  Edit2,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { api } from '../../services/api';
import { SavingsGoal } from '../../types';
import { useToast } from '../../context/ToastContext';
import { useCountUp } from '../../hooks/useCountUp';
import { GoalModal } from './GoalModal';
import { ContributeModal } from './ContributeModal';

interface GoalsViewProps {
  refreshTrigger?: number;
}

export const GoalsView: React.FC<GoalsViewProps> = ({ refreshTrigger = 0 }) => {
  const { showToast } = useToast();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [summary, setSummary] = useState({
    totalTarget: 0,
    totalCurrent: 0,
    totalRemaining: 0,
    overallProgress: 0,
    totalPlannedMonthly: 0,
  });
  const [loading, setLoading] = useState(true);
  const [barsReady, setBarsReady] = useState(false);

  // Modals
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const [contributeModalOpen, setContributeModalOpen] = useState(false);
  const [selectedGoalForDeposit, setSelectedGoalForDeposit] = useState<SavingsGoal | null>(null);

  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      setBarsReady(false);
      const res = await api.getGoals();
      if (res.success) {
        setGoals(res.goals);
        setSummary(res.summary);
      }
    } catch (err: any) {
      console.error('Fetch goals error:', err);
      showToast('error', err.message || 'Unable to load savings goals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [refreshTrigger]);

  useEffect(() => {
    if (!loading && goals.length > 0) {
      const raf = window.requestAnimationFrame(() => {
        setBarsReady(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [loading, goals]);

  const confirmDeleteGoal = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.deleteGoal(pendingDelete.id);
      showToast('success', `Deleted goal "${pendingDelete.name}".`);
      setPendingDelete(null);
      await fetchGoals();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete goal.');
    } finally {
      setDeleting(false);
    }
  };

  const animatedTarget = useCountUp(summary.totalTarget, 650);
  const animatedCurrent = useCountUp(summary.totalCurrent, 650);
  const animatedRemaining = useCountUp(summary.totalRemaining, 650);
  const animatedMonthly = useCountUp(summary.totalPlannedMonthly, 650);
  const animatedOverallPct = useCountUp(summary.overallProgress, 650);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gf-text tracking-tight">
            Household Savings Goals
          </h1>
          <p className="text-xs sm:text-sm text-gf-text-secondary mt-1">
            Build dedicated funds for education, home upgrades, safety buffers, and life milestones.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setEditingGoal(null);
            setGoalModalOpen(true);
          }}
          icon={<PlusCircle className="w-4 h-4" />}
        >
          Create Savings Goal
        </Button>
      </div>

      {/* KPI Highlights Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hoverable className="animate-fade-up" style={{ animationDelay: '50ms' }}>
          <CardContent className="pt-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
              Total Target Goal
            </span>
            <p className="text-2xl font-extrabold text-gf-text mt-1 tabular-nums">
              ₹{animatedTarget.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gf-text-secondary mt-0.5">
              Across {goals.length} active household goals
            </p>
          </CardContent>
        </Card>

        <Card hoverable className="animate-fade-up" style={{ animationDelay: '100ms' }}>
          <CardContent className="pt-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
              Accumulated So Far
            </span>
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
              ₹{animatedCurrent.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gf-text-secondary mt-0.5 tabular-nums">
              {animatedOverallPct}% of milestone portfolio funded
            </p>
          </CardContent>
        </Card>

        <Card hoverable className="animate-fade-up" style={{ animationDelay: '150ms' }}>
          <CardContent className="pt-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
              Remaining to Accumulate
            </span>
            <p className="text-2xl font-extrabold text-gf-text mt-1 tabular-nums">
              ₹{animatedRemaining.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gf-text-secondary mt-0.5">
              Target deficit across all goals
            </p>
          </CardContent>
        </Card>

        <Card hoverable className="animate-fade-up" style={{ animationDelay: '200ms' }}>
          <CardContent className="pt-5">
            <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
              Monthly Planned Savings
            </span>
            <p className="text-2xl font-extrabold text-purple-700 dark:text-purple-400 mt-1 tabular-nums">
              ₹{animatedMonthly.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gf-text-secondary mt-0.5">Committed SIPs & deposits</p>
          </CardContent>
        </Card>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-4 animate-fade-up"
              style={{ animationDelay: `${i * 55}ms` }}
            >
              <div className="flex justify-between">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-6 w-52" />
              <Skeleton className="h-2.5 w-full" rounded="full" />
              <Skeleton className="h-24 w-full" rounded="xl" />
            </div>
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="text-center py-16 bg-gf-card rounded-2xl border border-gf-border p-8 animate-fade-up shadow-card">
          <PiggyBank className="w-12 h-12 text-gf-text-secondary/60 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gf-text">No savings goals created yet</h3>
          <p className="text-xs text-gf-text-secondary max-w-sm mx-auto mt-1 mb-5 leading-relaxed">
            Create structured goals with target dates and planned monthly contributions to see projections.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingGoal(null);
              setGoalModalOpen(true);
            }}
          >
            Create Your First Goal
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {goals.map((g, idx) => {
            const deadlineDate = new Date(g.deadline);
            const monthsRemaining = Math.max(
              0,
              Math.ceil((deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30.4))
            );
            const isCompleted = g.currentAmount >= g.targetAmount;

            return (
              <Card
                key={g.id}
                hoverable
                className="flex flex-col justify-between overflow-hidden animate-fade-up"
                style={{ animationDelay: `${100 + idx * 55}ms` }}
              >
                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: g.color || '#10B981' }}
                />

                <CardContent className="pt-5 space-y-4">
                  {/* Title & Badges */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral" size="sm">
                          {g.category}
                        </Badge>
                        {isCompleted ? (
                          <Badge variant="emerald" size="sm">
                            <CheckCircle2 className="w-3 h-3" /> Completed!
                          </Badge>
                        ) : g.onTrack ? (
                          <Badge variant="emerald" size="sm">
                            On Track
                          </Badge>
                        ) : (
                          <Badge variant="amber" size="sm">
                            Needs Attention
                          </Badge>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-gf-text mt-1">{g.name}</h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingGoal(g);
                          setGoalModalOpen(true);
                        }}
                        className="p-1.5 text-gf-text-secondary hover:text-gf-text rounded-lg hover:bg-gf-muted transition-all duration-150 hover:scale-105 active:scale-95"
                        title="Edit Goal"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setPendingDelete({ id: g.id, name: g.name })}
                        className="p-1.5 text-gf-text-secondary hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-all duration-150 hover:scale-105 active:scale-95"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Financial Amounts & Animated Progress */}
                  <div>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-2xl font-extrabold text-gf-text tabular-nums">
                        ₹{g.currentAmount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs font-semibold text-gf-text-secondary tabular-nums">
                        Target: ₹{g.targetAmount.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="w-full bg-gf-muted h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          width: barsReady ? `${Math.min(100, g.progressPercent)}%` : '0%',
                          backgroundColor: g.color || '#10B981',
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs font-semibold text-gf-text-secondary mt-1.5 tabular-nums">
                      <span>{g.progressPercent}% achieved</span>
                      <span>₹{g.remainingAmount.toLocaleString('en-IN')} remaining</span>
                    </div>
                  </div>

                  {/* Smart Projection Box */}
                  <div className="p-3.5 rounded-xl bg-gf-muted/60 border border-gf-border space-y-2 text-xs">
                    <div className="flex items-center justify-between text-gf-text-secondary font-medium">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gf-text-secondary" />
                        Target Deadline:
                      </span>
                      <span className="font-bold text-gf-text">
                        {deadlineDate.toLocaleDateString('en-IN', {
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        ({monthsRemaining} mos)
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-gf-text-secondary font-medium">
                      <span className="flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-gf-text-secondary" />
                        Planned Monthly:
                      </span>
                      <span className="font-bold text-gf-text tabular-nums">
                        ₹{g.monthlyPlannedContribution.toLocaleString('en-IN')}/mo
                      </span>
                    </div>

                    <div className="pt-2 border-t border-gf-border text-[11px] leading-relaxed">
                      {isCompleted ? (
                        <p className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Congratulations! You reached your goal target.
                        </p>
                      ) : g.projectedCompletionDate ? (
                        <p
                          className={
                            g.onTrack
                              ? 'text-emerald-800 dark:text-emerald-300'
                              : 'text-amber-800 dark:text-amber-300'
                          }
                        >
                          <span className="font-bold">Projection:</span> At ₹{g.monthlyPlannedContribution.toLocaleString('en-IN')}/mo, you will achieve this by{' '}
                          <span className="font-bold">
                            {new Date(g.projectedCompletionDate).toLocaleDateString('en-IN', {
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>{' '}
                          {g.onTrack ? '(On schedule!)' : `(Takes ${g.projectedMonths} months)`}
                        </p>
                      ) : (
                        <p className="text-gf-text-secondary">
                          <span className="font-bold">Guidance:</span> Save{' '}
                          <span className="font-bold text-gf-text">
                            ₹{g.requiredMonthly.toLocaleString('en-IN')}/mo
                          </span>{' '}
                          to achieve this by the deadline.
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>

                {/* Card Footer: One-click Deposit */}
                <div className="px-6 py-3.5 border-t border-gf-border bg-gf-muted/40 flex items-center justify-between">
                  <span className="text-[11px] text-gf-text-secondary font-medium">
                    Updated{' '}
                    {new Date(g.updatedAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setSelectedGoalForDeposit(g);
                      setContributeModalOpen(true);
                    }}
                    icon={<ArrowUpRight className="w-4 h-4" />}
                    className="text-xs"
                  >
                    Deposit Savings
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Goal Modal */}
      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        onSuccess={(msg) => {
          fetchGoals();
          if (msg) showToast('success', msg);
        }}
        initialData={editingGoal}
      />

      {/* Contribute Modal */}
      <ContributeModal
        isOpen={contributeModalOpen}
        onClose={() => setContributeModalOpen(false)}
        onSuccess={(msg) => {
          fetchGoals();
          if (msg) showToast('success', msg);
        }}
        goal={selectedGoalForDeposit}
      />

      {/* Delete Goal Confirmation Modal */}
      <Modal
        isOpen={!!pendingDelete}
        onClose={() => !deleting && setPendingDelete(null)}
        title="Delete Savings Goal"
        description="This permanently removes this goal from your household tracker"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gf-text-secondary leading-relaxed">
            Are you sure you want to delete{' '}
            <span className="font-bold text-gf-text">"{pendingDelete?.name}"</span>?
          </p>
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gf-border">
            <Button variant="outline" size="sm" onClick={() => setPendingDelete(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={confirmDeleteGoal} isLoading={deleting}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
