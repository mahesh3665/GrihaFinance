import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { api } from '../../services/api';
import { SavingsGoal } from '../../types';
import { IndianRupee, Sparkles, CheckCircle2 } from 'lucide-react';

interface ContributeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message?: string) => void;
  goal: SavingsGoal | null;
}

export const ContributeModal: React.FC<ContributeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  goal,
}) => {
  const [amount, setAmount] = useState('5000');
  const [recordAsTransaction, setRecordAsTransaction] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAmount('5000');
      setRecordAsTransaction(true);
      setPaymentMethod('Bank Transfer');
      setError(null);
      setSuccessMsg(null);
      setLoading(false);
    }
  }, [isOpen, goal]);

  if (!goal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid contribution amount.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await api.contributeToGoal(goal.id, {
        amount: Number(amount),
        recordAsTransaction,
        paymentMethod,
      });
      const msg = `Deposited ₹${Number(amount).toLocaleString('en-IN')} towards "${goal.name}".`;
      setSuccessMsg(msg);
      window.setTimeout(() => {
        onSuccess(msg);
        onClose();
      }, 420);
    } catch (err: any) {
      setError(err.message || 'Failed to record contribution');
    } finally {
      setLoading(false);
    }
  };

  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Savings to ${goal.name}`}
      description={`Currently saved: ₹${goal.currentAmount.toLocaleString('en-IN')} of ₹${goal.targetAmount.toLocaleString('en-IN')}`}
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200 flex items-center gap-2.5 text-xs font-semibold animate-success-pop">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && !successMsg && <Alert type="danger">{error}</Alert>}

        <div className="p-3 rounded-xl bg-gf-muted border border-gf-border flex items-center justify-between text-xs animate-fade-up">
          <span className="text-gf-text-secondary font-medium">Remaining to target:</span>
          <span className="font-bold text-gf-text tabular-nums">₹{remaining.toLocaleString('en-IN')}</span>
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '40ms' }}>
          <Input
            label="Deposit Amount (₹)"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            prefixIcon={<IndianRupee className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
            autoFocus
          />
        </div>

        <div className="flex gap-2 animate-fade-up" style={{ animationDelay: '80ms' }}>
          {[2000, 5000, 10000, 25000].map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={loading || !!successMsg}
              onClick={() => setAmount(preset.toString())}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all duration-150 active:scale-95 ${
                amount === preset.toString()
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                  : 'border-gf-border bg-gf-secondary hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 text-gf-text-secondary hover:text-gf-text'
              }`}
            >
              +₹{preset >= 1000 ? `${preset / 1000}k` : preset}
            </button>
          ))}
        </div>

        <div className="space-y-2.5 pt-2 border-t border-gf-border animate-fade-up" style={{ animationDelay: '120ms' }}>
          <div className="flex items-center gap-2">
            <input
              id="record-tx"
              type="checkbox"
              checked={recordAsTransaction}
              onChange={(e) => setRecordAsTransaction(e.target.checked)}
              disabled={loading || !!successMsg}
              className="w-4 h-4 text-emerald-600 rounded border-gf-border bg-gf-secondary focus:ring-gf-accent"
            />
            <label htmlFor="record-tx" className="text-xs text-gf-text-secondary font-medium cursor-pointer">
              Also record as an expense under "Investment & Savings"
            </label>
          </div>

          <div
            className={`grid transition-all duration-200 ${
              recordAsTransaction ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <label className="block text-xs font-semibold text-gf-text mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                disabled={loading || !!successMsg}
                tabIndex={recordAsTransaction ? 0 : -1}
                className="w-full text-xs rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
              >
                <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Cash">Cash Deposit</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={loading}
            disabled={!!successMsg}
            icon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Confirm Deposit
          </Button>
        </div>
      </form>
    </Modal>
  );
};
