import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { api } from '../../services/api';
import { SavingsGoal } from '../../types';
import { IndianRupee, Target, Calendar, CheckCircle2 } from 'lucide-react';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message?: string) => void;
  initialData?: SavingsGoal | null;
}

const CATEGORIES = ['General', 'Security', 'Education', 'Home Upgrade', 'Travel & Lifestyle', 'Vehicle', 'Retirement'];
const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];

export const GoalModal: React.FC<GoalModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}) => {
  const defaultDeadline = () =>
    new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [name, setName] = useState(initialData?.name || '');
  const [targetAmount, setTargetAmount] = useState(initialData ? initialData.targetAmount.toString() : '');
  const [currentAmount, setCurrentAmount] = useState(initialData ? initialData.currentAmount.toString() : '0');
  const [monthlyPlannedContribution, setMonthlyPlannedContribution] = useState(
    initialData ? initialData.monthlyPlannedContribution.toString() : '5000'
  );
  const [deadline, setDeadline] = useState(
    initialData?.deadline ? initialData.deadline.split('T')[0] : defaultDeadline()
  );
  const [category, setCategory] = useState(initialData?.category || 'General');
  const [color, setColor] = useState(initialData?.color || '#10B981');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(initialData?.name || '');
      setTargetAmount(initialData ? initialData.targetAmount.toString() : '');
      setCurrentAmount(initialData ? initialData.currentAmount.toString() : '0');
      setMonthlyPlannedContribution(
        initialData ? initialData.monthlyPlannedContribution.toString() : '5000'
      );
      setDeadline(
        initialData?.deadline ? initialData.deadline.split('T')[0] : defaultDeadline()
      );
      setCategory(initialData?.category || 'General');
      setColor(initialData?.color || '#10B981');
      setError(null);
      setSuccessMsg(null);
      setLoading(false);
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a goal name.');
      return;
    }
    if (!targetAmount || Number(targetAmount) <= 0) {
      setError('Target amount must be greater than zero.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      if (initialData) {
        await api.updateGoal(initialData.id, {
          name: name.trim(),
          targetAmount: Number(targetAmount),
          currentAmount: Number(currentAmount) || 0,
          monthlyPlannedContribution: Number(monthlyPlannedContribution) || 0,
          deadline: new Date(deadline).toISOString(),
          category,
          color,
        });
        const msg = `Updated goal "${name.trim()}".`;
        setSuccessMsg(msg);
        window.setTimeout(() => {
          onSuccess(msg);
          onClose();
        }, 420);
      } else {
        await api.createGoal({
          name: name.trim(),
          targetAmount: Number(targetAmount),
          currentAmount: Number(currentAmount) || 0,
          monthlyPlannedContribution: Number(monthlyPlannedContribution) || 0,
          deadline: new Date(deadline).toISOString(),
          category,
          color,
        });
        const msg = `Created savings goal "${name.trim()}".`;
        setSuccessMsg(msg);
        window.setTimeout(() => {
          onSuccess(msg);
          onClose();
        }, 420);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save savings goal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Savings Goal' : 'Create New Savings Goal'}
      description="Define a target, timeline, and regular contributions"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200 flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-success-pop">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && !successMsg && <Alert type="danger">{error}</Alert>}

        <div className="animate-fade-up">
          <Input
            label="Goal Name"
            placeholder="e.g. Higher Education Fund, Home Solar, Emergency Buffer"
            value={name}
            onChange={(e) => setName(e.target.value)}
            prefixIcon={<Target className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-fade-up" style={{ animationDelay: '40ms' }}>
          <Input
            label="Target Amount (₹)"
            type="number"
            placeholder="100000"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            prefixIcon={<IndianRupee className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
          />

          <Input
            label="Already Saved (₹)"
            type="number"
            placeholder="0"
            value={currentAmount}
            onChange={(e) => setCurrentAmount(e.target.value)}
            prefixIcon={<IndianRupee className="w-4 h-4" />}
            disabled={loading || !!successMsg}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-fade-up" style={{ animationDelay: '80ms' }}>
          <Input
            label="Monthly Planned Contribution (₹)"
            type="number"
            placeholder="5000"
            value={monthlyPlannedContribution}
            onChange={(e) => setMonthlyPlannedContribution(e.target.value)}
            prefixIcon={<IndianRupee className="w-4 h-4" />}
            helperText="Used to project your completion date"
            disabled={loading || !!successMsg}
          />

          <Input
            label="Target Deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            prefixIcon={<Calendar className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gf-text mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading || !!successMsg}
              className="w-full text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2.5 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gf-text mb-1.5">
              Accent Color
            </label>
            <div className="flex items-center gap-2 pt-1">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={loading || !!successMsg}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-all duration-150 active:scale-95 ${
                    color === c
                      ? 'scale-110 border-gf-text shadow-sm ring-2 ring-gf-accent/30'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gf-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={loading}
            disabled={!!successMsg}
          >
            {initialData ? 'Update Goal' : 'Create Goal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
