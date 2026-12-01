import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  IndianRupee,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';

interface AuthFormProps {
  onAuthStart?: () => void;
  onAuthComplete?: () => void;
  onAuthError?: () => void;
  initialMode?: 'login' | 'register';
}

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  monthlyIncome?: string;
}

export const AuthForm: React.FC<AuthFormProps> = ({
  onAuthStart,
  onAuthComplete,
  onAuthError,
  initialMode = 'login',
}) => {
  const { login, register, loginAsDemo } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'recovery'>(initialMode);
  const isSignUp = mode === 'register';
  const isRecovery = mode === 'recovery';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('75000');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<'submit' | 'demo' | null>(null);

  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const switchMode = (nextMode: 'login' | 'register' | 'recovery') => {
    if (nextMode === mode || activeAction || successMessage) return;
    setMode(nextMode);
    setError(null);
    setFieldErrors({});
  };

  const validateFields = (): boolean => {
    const errors: FieldErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (isSignUp && name.trim().length < 2) {
      errors.name = 'Household name must be at least 2 characters.';
    }
    if (!emailPattern.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (isSignUp && password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    } else if (!isSignUp && password.length === 0) {
      errors.password = 'Password is required.';
    }
    if (isSignUp && monthlyIncome !== '' && Number(monthlyIncome) < 0) {
      errors.monthlyIncome = 'Monthly income cannot be negative.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const finishWithSuccess = (message: string) => {
    setSuccessMessage(message);
    redirectTimerRef.current = window.setTimeout(() => {
      onAuthComplete?.();
    }, 650);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateFields()) return;

    setActiveAction('submit');
    onAuthStart?.();

    try {
      if (isSignUp) {
        await register(
          name.trim(),
          email.trim(),
          password,
          monthlyIncome === '' ? 0 : Number(monthlyIncome)
        );
        finishWithSuccess('Account created! Preparing your household workspace...');
      } else {
        await login(email.trim(), password);
        finishWithSuccess('Signed in! Opening your household dashboard...');
      }
    } catch (err: any) {
      onAuthError?.();
      setError(err.message || 'Authentication failed. Please check your credentials.');
      setActiveAction(null);
    }
  };

  const handleDemoClick = async () => {
    if (activeAction || successMessage) return;
    setError(null);
    setFieldErrors({});
    setActiveAction('demo');
    onAuthStart?.();

    try {
      await loginAsDemo();
      finishWithSuccess('Demo household ready! Loading Priya & Rajesh’s dashboard...');
    } catch (err: any) {
      onAuthError?.();
      setError(err.message || 'Failed to connect to the demo household.');
      setActiveAction(null);
    }
  };

  const isBusy = activeAction !== null || successMessage !== null;

  return (
    <div className="space-y-5">
      {/* Header text transitions smoothly on mode toggle */}
      <div className="space-y-1">
        <h2
          key={`heading-${mode}`}
          className="text-xl sm:text-2xl font-extrabold text-gf-text tracking-tight animate-fade-up"
        >
          {isRecovery
            ? 'Password recovery & reset'
            : isSignUp
            ? 'Create your household account'
            : 'Welcome back'}
        </h2>
        <p
          key={`sub-${mode}`}
          className="text-xs sm:text-sm text-gf-text-secondary animate-fade-in"
        >
          {isRecovery
            ? 'How password recovery works in your local GrihaFinance workspace.'
            : isSignUp
            ? 'Set up a private space for household budgets, goals, and planning.'
            : 'Sign in to review your monthly cash flow, budgets, and savings goals.'}
        </p>
      </div>

      {/* Smooth Segmented Mode Switcher (Sign In / Create Account) */}
      {!isRecovery && (
        <div
          className="relative grid grid-cols-2 p-1 rounded-xl bg-gf-muted dark:bg-[#0B1120]/70 border border-gf-border"
          role="tablist"
          aria-label="Authentication mode"
        >
          <div
            aria-hidden="true"
            className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-gf-card dark:bg-gf-elevated shadow-subtle border border-gf-border/80 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSignUp ? 'translate-x-full' : 'translate-x-0'
            }`}
          />
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUp}
            disabled={isBusy}
            onClick={() => switchMode('login')}
            className={`relative z-10 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors duration-200 ${
              !isSignUp ? 'text-gf-text' : 'text-gf-text-secondary hover:text-gf-text'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUp}
            disabled={isBusy}
            onClick={() => switchMode('register')}
            className={`relative z-10 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors duration-200 ${
              isSignUp ? 'text-gf-text' : 'text-gf-text-secondary hover:text-gf-text'
            }`}
          >
            Create Account
          </button>
        </div>
      )}

      {/* Animated Success / Error Messages */}
      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 text-emerald-950 dark:text-emerald-100 flex items-center gap-3 shadow-sm animate-success-pop"
        >
          <div className="w-8 h-8 rounded-full bg-gf-accent text-white flex items-center justify-center shrink-0 shadow-sm">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-100">
            {successMessage}
          </div>
        </div>
      )}

      {error && !successMessage && (
        <Alert type="danger" key={error}>
          {error}
        </Alert>
      )}

      {isRecovery ? (
        <div className="space-y-4 animate-fade-up">
          <div className="p-4 rounded-2xl bg-gf-muted dark:bg-[#0B1120]/70 border border-gf-border space-y-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-bold text-gf-text">
              <KeyRound className="w-4 h-4 text-gf-accent shrink-0" />
              <span>Local Household Password Reset</span>
            </div>
            <p className="text-gf-text-secondary leading-relaxed text-xs">
              GrihaFinance stores encrypted credentials locally without connecting to an external email service, so automated password-reset emails are not active in this prototype.
            </p>
            <ul className="space-y-1.5 text-xs text-gf-text-secondary list-disc pl-4">
              <li>If you are testing the seeded sample household, use the <strong className="text-gf-text">Explore as Demo Household</strong> button below.</li>
              <li>To start a fresh workspace, create a new household account with your email.</li>
              <li>Database administrators can re-seed default access via <code className="px-1.5 py-0.5 rounded bg-gf-card border border-gf-border text-[11px] text-gf-accent">npm run db:seed</code>.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              type="button"
              variant="primary"
              size="md"
              className="flex-1"
              icon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => switchMode('login')}
            >
              Back to Sign In
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => switchMode('register')}
            >
              Create New Account
            </Button>
          </div>
        </div>
      ) : (
        /* Email & Password Form */
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          {/* Registration-only Name field with smooth height/opacity transition */}
          <div
            className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSignUp
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
            aria-hidden={!isSignUp}
          >
            <div className="overflow-hidden">
              <div className="pt-0.5 pb-1">
                <Input
                  label="Household or Family Name"
                  placeholder="e.g. Sharma Family or Priya Sharma"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  prefixIcon={<User className="w-4 h-4" />}
                  error={fieldErrors.name}
                  tabIndex={isSignUp ? 0 : -1}
                  disabled={isBusy}
                />
              </div>
            </div>
          </div>

          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="household@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            prefixIcon={<Mail className="w-4 h-4" />}
            error={fieldErrors.email}
            disabled={isBusy}
            required
          />

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="auth-password-input"
                className="block text-xs sm:text-sm font-semibold text-gf-text"
              >
                Password
              </label>
              {!isSignUp && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => switchMode('recovery')}
                  className="text-xs font-semibold text-gf-accent hover:text-gf-accent-hover transition-colors focus:outline-none focus-visible:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <Input
              id="auth-password-input"
              type={showPassword ? 'text' : 'password'}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              placeholder={isSignUp ? 'Minimum 6 characters' : 'Enter your password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              prefixIcon={<Lock className="w-4 h-4" />}
              suffixAction={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="p-1.5 rounded-lg text-gf-text-secondary hover:text-gf-text hover:bg-gf-muted transition-colors focus:outline-none focus:ring-2 focus:ring-gf-accent/40"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              error={fieldErrors.password}
              disabled={isBusy}
              required
            />
          </div>

          {/* Registration-only Monthly Income field with smooth height/opacity transition */}
          <div
            className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSignUp
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
            aria-hidden={!isSignUp}
          >
            <div className="overflow-hidden">
              <div className="pt-0.5 pb-1">
                <Input
                  label="Estimated Monthly Household Income (₹)"
                  type="number"
                  min="0"
                  placeholder="75000"
                  value={monthlyIncome}
                  onChange={(e) => {
                    setMonthlyIncome(e.target.value);
                    if (fieldErrors.monthlyIncome) {
                      setFieldErrors((prev) => ({ ...prev, monthlyIncome: undefined }));
                    }
                  }}
                  prefixIcon={<IndianRupee className="w-4 h-4" />}
                  helperText="Pre-configures 50/30/20 allocation targets and buffer estimates."
                  error={fieldErrors.monthlyIncome}
                  tabIndex={isSignUp ? 0 : -1}
                  disabled={isBusy}
                />
              </div>
            </div>
          </div>

          {/* Emerald Primary Submit CTA Button */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="group w-full mt-2 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 dark:from-emerald-500 dark:to-emerald-600 dark:hover:from-emerald-600 dark:hover:to-emerald-700 shadow-md shadow-emerald-600/20 hover:shadow-lg hover:shadow-emerald-600/30"
            isLoading={activeAction === 'submit'}
            disabled={isBusy && activeAction !== 'submit'}
          >
            {activeAction === 'submit' ? (
              isSignUp ? 'Creating household account...' : 'Signing in securely...'
            ) : (
              <span className="inline-flex items-center gap-2">
                {isSignUp ? 'Create Household Account' : 'Sign In to Dashboard'}
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            )}
          </Button>
        </form>
      )}

      {/* Divider */}
      <div className="relative flex items-center py-0.5">
        <div className="flex-grow border-t border-gf-border" />
        <span className="mx-3 text-[11px] font-bold uppercase tracking-wider text-gf-text-secondary">
          Or explore with sample data
        </span>
        <div className="flex-grow border-t border-gf-border" />
      </div>

      {/* Glowing Demo Household Button matching both themes */}
      <button
        type="button"
        onClick={handleDemoClick}
        disabled={isBusy}
        className="group relative w-full overflow-hidden rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/75 dark:bg-[#0F1B2D] px-4 py-3 text-left transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-emerald-400 dark:hover:border-emerald-400/60 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 shadow-emerald-glow hover:shadow-emerald-glow-lg active:translate-y-0 active:scale-[0.985] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus:outline-none focus:ring-2 focus:ring-gf-accent focus:ring-offset-2 focus:ring-offset-gf-card dark:focus:ring-offset-gf-elevated"
      >
        {/* Subtle hover sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-emerald-200/35 dark:via-emerald-400/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
        {activeAction === 'demo' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-emerald-200/40 dark:via-emerald-400/20 to-transparent animate-shimmer-slide"
          />
        )}

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gf-accent text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Sparkles className={`w-4 h-4 text-amber-200 ${activeAction === 'demo' ? 'animate-spin' : ''}`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-gf-text truncate">
                {activeAction === 'demo' ? 'Loading Demo Household...' : 'Explore as Demo Household'}
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-gf-text-secondary truncate">
                Instant preview with Priya & Rajesh’s sample budgets & goals
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-700 dark:text-gf-accent shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
        </div>
      </button>

      {/* Footer security / privacy reassurance */}
      <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-gf-text-secondary">
        <ShieldCheck className="w-3.5 h-3.5 text-gf-accent shrink-0" />
        <span>Private household records • Encrypted password & JWT session</span>
      </div>
    </div>
  );
};
