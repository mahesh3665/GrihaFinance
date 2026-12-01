import React, { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { api } from '../../services/api';
import { Transaction } from '../../types';
import { getCategoryVisual } from './categoryIcons';
import { IndianRupee, Calendar, FileText, CheckCircle2, Repeat } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message?: string) => void;
  initialData?: Transaction | null;
  defaultType?: 'INCOME' | 'EXPENSE';
}

const EXPENSE_CATEGORIES = [
  'Housing & Rent',
  'Groceries & Essentials',
  'Utilities & Bills',
  'Healthcare & Medical',
  'Education & Children',
  'Transport & Fuel',
  'Discretionary & Leisure',
  'Investment & Savings',
  'Other Expense',
];

const INCOME_CATEGORIES = [
  'Salary',
  'Business & Freelance',
  'Investments & Dividends',
  'Rental Income',
  'Pension / Government Transfer',
  'Other Income',
];

const PAYMENT_METHODS = ['UPI', 'Bank Transfer', 'Credit Card', 'Debit Card', 'Cash'];

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialData,
  defaultType = 'EXPENSE',
}) => {
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>(initialData?.type || defaultType);
  const [category, setCategory] = useState(
    initialData?.category || (defaultType === 'EXPENSE' ? 'Groceries & Essentials' : 'Salary')
  );
  const [amount, setAmount] = useState(initialData ? initialData.amount.toString() : '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [date, setDate] = useState(
    initialData?.date ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0]
  );
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || 'UPI');
  const [isRecurring, setIsRecurring] = useState(initialData?.isRecurring || false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync form state cleanly whenever modal opens or target record changes
  useEffect(() => {
    if (isOpen) {
      const nextType = initialData?.type || defaultType;
      setType(nextType);
      setCategory(
        initialData?.category ||
          (nextType === 'EXPENSE' ? 'Groceries & Essentials' : 'Salary')
      );
      setAmount(initialData ? initialData.amount.toString() : '');
      setDescription(initialData?.description || '');
      setDate(
        initialData?.date
          ? initialData.date.split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
      setPaymentMethod(initialData?.paymentMethod || 'UPI');
      setIsRecurring(initialData?.isRecurring || false);
      setError(null);
      setSuccessMsg(null);
      setLoading(false);
    }
  }, [isOpen, initialData, defaultType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a brief description.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      if (initialData) {
        await api.updateTransaction(initialData.id, {
          type,
          category,
          amount: Number(amount),
          date: new Date(date).toISOString(),
          description: description.trim(),
          paymentMethod,
          isRecurring,
        });
        const msg = 'Transaction updated successfully.';
        setSuccessMsg(msg);
        window.setTimeout(() => {
          onSuccess(msg);
          onClose();
        }, 420);
      } else {
        await api.createTransaction({
          type,
          category,
          amount: Number(amount),
          date: new Date(date).toISOString(),
          description: description.trim(),
          paymentMethod,
          isRecurring,
        });
        const msg = `${type === 'INCOME' ? 'Income' : 'Expense'} recorded successfully.`;
        setSuccessMsg(msg);
        window.setTimeout(() => {
          onSuccess(msg);
          onClose();
        }, 420);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save transaction');
    } finally {
      setLoading(false);
    }
  };

  const categories = type === 'EXPENSE' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const categoryVisual = getCategoryVisual(category, type);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        initialData
          ? 'Edit Transaction'
          : type === 'EXPENSE'
          ? 'Add Household Expense'
          : 'Record Household Income'
      }
      description="Keep your household records and budget analytics accurate"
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

        {/* Sliding Expense / Income Type Toggle */}
        <div className="relative grid grid-cols-2 p-1 bg-gf-muted border border-gf-border rounded-xl animate-fade-up">
          <div
            aria-hidden="true"
            className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-gf-card shadow-subtle border border-gf-border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              type === 'INCOME' ? 'translate-x-full' : 'translate-x-0'
            }`}
          />
          <button
            type="button"
            disabled={loading || !!successMsg}
            onClick={() => {
              setType('EXPENSE');
              if (!EXPENSE_CATEGORIES.includes(category)) {
                setCategory('Groceries & Essentials');
              }
            }}
            className={`relative z-10 py-2 text-xs font-bold rounded-lg transition-colors duration-200 ${
              type === 'EXPENSE'
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-gf-text-secondary hover:text-gf-text'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            disabled={loading || !!successMsg}
            onClick={() => {
              setType('INCOME');
              if (!INCOME_CATEGORIES.includes(category)) {
                setCategory('Salary');
              }
            }}
            className={`relative z-10 py-2 text-xs font-bold rounded-lg transition-colors duration-200 ${
              type === 'INCOME'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-gf-text-secondary hover:text-gf-text'
            }`}
          >
            Income
          </button>
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '40ms' }}>
          <Input
            label="Amount (₹)"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            prefixIcon={<IndianRupee className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
            autoFocus
          />
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-fade-up"
          style={{ animationDelay: '80ms' }}
        >
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs sm:text-sm font-semibold text-gf-text">
                Category
              </label>
              <span
                key={category}
                className={`w-6 h-6 rounded-md border flex items-center justify-center animate-success-pop ${categoryVisual.bgClass} ${categoryVisual.textClass}`}
              >
                {categoryVisual.icon}
              </span>
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading || !!successMsg}
              className="w-full text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2.5 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gf-text mb-1.5 sm:mt-0.5">
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              disabled={loading || !!successMsg}
              className="w-full text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2.5 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '120ms' }}>
          <Input
            label="Description / Merchant"
            placeholder="e.g., Local Kirana, Electricity bill, Monthly salary"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            prefixIcon={<FileText className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
          />
        </div>

        <div className="animate-fade-up" style={{ animationDelay: '160ms' }}>
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            prefixIcon={<Calendar className="w-4 h-4" />}
            disabled={loading || !!successMsg}
            required
          />
        </div>

        <label
          htmlFor="recurring"
          className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-all duration-200 cursor-pointer select-none animate-fade-up ${
            isRecurring
              ? 'bg-emerald-50/70 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-950 dark:text-emerald-200'
              : 'bg-gf-muted/70 border-gf-border text-gf-text-secondary hover:border-gf-text-secondary/50'
          }`}
          style={{ animationDelay: '200ms' }}
        >
          <div className="flex items-center gap-2.5">
            <input
              id="recurring"
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              disabled={loading || !!successMsg}
              className="w-4 h-4 text-emerald-600 rounded border-gf-border bg-gf-secondary focus:ring-gf-accent"
            />
            <span className="text-xs font-semibold">
              Mark as recurring monthly bill or income
            </span>
          </div>
          <Repeat
            className={`w-4 h-4 transition-transform duration-300 ${
              isRecurring ? 'text-emerald-600 dark:text-emerald-400 rotate-180' : 'text-gf-text-secondary'
            }`}
          />
        </label>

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
            {initialData ? 'Update Record' : 'Save Record'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
