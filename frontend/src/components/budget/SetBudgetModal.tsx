import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { api } from '../../services/api';
import { Budget } from '../../types';
import { getCategoryVisual } from './categoryIcons';
import { IndianRupee, BellRing, CheckCircle2 } from 'lucide-react';

interface SetBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message?: string) => void;
  initialData?: Budget | null;
  currentMonth: number;
  currentYear: number;
}

const CATEGORIES = [
  'Housing & Rent',
  'Groceries & Essentials',
  'Utilities & Bills',
  'Healthcare & Medical',
  'Education & Children',
  'Transport & Fuel',
  'Discretionary & Leisure',
  'Investment & Savings',
  'Personal & Clothing',
  'Other Expense',
];

export const SetBudgetModal: React.FC<SetBudgetModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  currentMonth,
  currentYear,
}) => {
  const [category, setCategory] = useState(initialData?.category || 'Groceries & Essentials');
  const [monthlyLimit, setMonthlyLimit] = useState(
    initialData ? initialData.monthlyLimit.toString() : '15000'
  );
  const [alertThreshold, setAlertThreshold] = useState(
    initialData ? initialData.alertThreshold.toString() : '80'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCategory(initialData?.category || 'Groceries & Essentials');
      setMonthlyLimit(initialData ? initialData.monthlyLimit.toString() : '15000');
      setAlertThreshold(initialData ? initialData.alertThreshold.toString() : '80');
      setError(null);
      setSuccessMsg(null);
      setLoading(false);
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!monthlyLimit || Number(monthlyLimit) <= 0) {
      setError('Please enter a valid monthly limit amount.');
      return;
    }

    const thresholdVal = Number(alertThreshold) || 80;
    if (thresholdVal < 50 || thresholdVal > 100) {
      setError('Alert threshold must be between 50% and 100%.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      if (initialData) {
        await api.updateBudget(initialData.id, {
          monthlyLimit: Number(monthlyLimit),
          alertThreshold: thresholdVal,
        });
        const msg = `${initialData.category} budget updated.`;
        setSuccessMsg(msg);
        window.setTimeout(() => {
          onSuccess(msg);
          onClose();
        }, 420);
      } else {
        await api.setBudget({
          category,
          monthlyLimit: Number(monthlyLimit),
          month: currentMonth,
          year: currentYear,
          alertThreshold: thresholdVal,
        });
        const msg = `Monthly budget saved for ${category}.`;
        setSuccessMsg(msg);
        window.setTimeout(() => {
          onSuccess(msg);
          onClose();
        }, 420);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save budget limit');
    } finally {
      setLoading(false);
    }
  };

  const activeCategory = initialData?.category || category;
  const visual = getCategoryVisual(activeCategory, 'EXPENSE');
  const clampedThreshold = Math.min(100, Math.max(50, Number(alertThreshold) || 80));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? `Edit ${initialData.category} Budget` : 'Set Monthly Category Budget'}
      description={`Set an allocation ceiling and warning trigger for ${currentMonth}/${currentYear}`}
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

        {!initialData ? (
          <div className="animate-fade-up">
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs sm:text-sm font-semibold text-gf-text">
                Category
              </label>
              <span
                key={category}
                className={`w-6 h-6 rounded-md border flex items-center justify-center animate-success-pop ${visual.bgClass} ${visual.textClass}`}
              >
                {visual.icon}
              </span>
            </div>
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
        ) : (
          <div className="p-3 bg-gf-muted rounded-xl border border-gf-border text-xs font-bold text-gf-text flex items-center gap-2.5 animate-fade-up">
            <span className={`w-7 h-7 rounded-lg border flex items-center justify-center ${visual.bgClass} ${visual.textClass}`}>
              {visual.icon}
            </span>
            <span>Category: {initialData.category}</span>
          </div>
        )}

        <div className="animate-fade-up" style={{ animationDelay: '50ms' }}>
          <Input
            label="Monthly Budget Ceiling (₹)"
            type="number"
            placeholder="15000"
            value={monthlyLimit}
            onChange={(e) => setMonthlyLimit(e.target.value)}
            prefixIcon={<IndianRupee className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
            autoFocus
          />
        </div>

        <div className="space-y-2 animate-fade-up" style={{ animationDelay: '100ms' }}>
          <Input
            label="Alert Threshold (% of limit)"
            type="number"
            min="50"
            max="100"
            placeholder="80"
            value={alertThreshold}
            onChange={(e) => setAlertThreshold(e.target.value)}
            prefixIcon={<BellRing className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            helperText="Advance warning triggers when spending crosses this percentage."
          />

          {/* Live Threshold Preview Bar */}
          <div className="p-3 rounded-xl bg-gf-muted/70 border border-gf-border space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-gf-text-secondary">
              <span>Warning Trigger Preview</span>
              <span className="text-amber-700 dark:text-amber-400 font-bold">{clampedThreshold}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-gf-border overflow-hidden relative">
              <div
                className="h-full bg-gf-accent rounded-full transition-[width] duration-300 ease-out"
                style={{ width: `${clampedThreshold}%` }}
              />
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
            {initialData ? 'Update Budget' : 'Save Budget'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
