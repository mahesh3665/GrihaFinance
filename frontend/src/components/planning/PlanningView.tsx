import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lightbulb,
  IndianRupee,
  Sparkles,
  PieChart as PieIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { Skeleton } from '../ui/Skeleton';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useCountUp } from '../../hooks/useCountUp';
import {
  PlanningProfile,
  EmergencyCalcResult,
  FinancialTip,
} from '../../types';

interface PlanningViewProps {
  onOpenCreateGoalWithPreset?: (preset: { name: string; targetAmount: number; monthlyPlannedContribution: number }) => void;
}

export const PlanningView: React.FC<PlanningViewProps> = () => {
  const { showToast } = useToast();
  const [_profile, setProfile] = useState<PlanningProfile | null>(null);
  const [tips, setTips] = useState<FinancialTip[]>([]);
  const [analysis, setAnalysis] = useState<{
    totalIncome: number;
    totalExpense: number;
    ratios: { needs: number; wants: number; savings: number };
  } | null>(null);

  // Calculator form state
  const [essentialExpenses, setEssentialExpenses] = useState<string>('50000');
  const [householdSize, setHouseholdSize] = useState<number>(3);
  const [incomeSource, setIncomeSource] = useState<'Salaried' | 'Business/Self-Employed' | 'Mixed'>('Salaried');
  const [riskFactor, setRiskFactor] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [currentBuffer, setCurrentBuffer] = useState<string>('150000');
  const [targetMonths, setTargetMonths] = useState<number>(6);

  const [calcResult, setCalcResult] = useState<EmergencyCalcResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [barsReady, setBarsReady] = useState(false);

  const calculateEmergencyFund = async (
    essentials: number,
    size: number,
    source: any,
    risk: any,
    buffer: number,
    months?: number
  ) => {
    setCalculating(true);
    try {
      const res = await api.calculateEmergencyFund({
        monthlyEssentialExpenses: Number(essentials),
        householdSize: size,
        primaryIncomeSource: source,
        riskFactor: risk,
        currentEmergencyBuffer: Number(buffer),
        targetMonths: months,
      });
      if (res.success) {
        setCalcResult(res.calculation);
      }
    } catch (err: any) {
      console.error('Calc error:', err);
      showToast('error', err.message || 'Unable to compute emergency buffer.');
    } finally {
      setCalculating(false);
    }
  };

  const loadPlanningData = async () => {
    try {
      setLoading(true);
      setBarsReady(false);
      const [profileRes, tipsRes] = await Promise.all([
        api.getPlanningProfile(),
        api.getFinancialTips(),
      ]);

      if (profileRes.success && profileRes.profile) {
        setProfile(profileRes.profile);
        setEssentialExpenses(profileRes.profile.monthlyEssentialExpenses.toString());
        setHouseholdSize(profileRes.profile.householdSize);
        setIncomeSource(profileRes.profile.primaryIncomeSource);
        setRiskFactor(profileRes.profile.riskFactor);
        setCurrentBuffer(profileRes.profile.currentEmergencyBuffer.toString());
        setTargetMonths(profileRes.profile.targetEmergencyMonths);
      }

      if (tipsRes.success) {
        setTips(tipsRes.tips);
        setAnalysis(tipsRes.analysis);
      }

      await calculateEmergencyFund(
        profileRes.profile?.monthlyEssentialExpenses || 50000,
        profileRes.profile?.householdSize || 3,
        profileRes.profile?.primaryIncomeSource || 'Salaried',
        profileRes.profile?.riskFactor || 'Medium',
        profileRes.profile?.currentEmergencyBuffer || 150000,
        profileRes.profile?.targetEmergencyMonths || 6
      );
    } catch (err: any) {
      console.error('Load planning data error:', err);
      showToast('error', err.message || 'Failed to load planning profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlanningData();
  }, []);

  useEffect(() => {
    if (!loading && (analysis || calcResult)) {
      const raf = window.requestAnimationFrame(() => {
        setBarsReady(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [loading, analysis, calcResult]);

  const handleRunCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    calculateEmergencyFund(
      Number(essentialExpenses),
      householdSize,
      incomeSource,
      riskFactor,
      Number(currentBuffer),
      targetMonths
    );
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await api.updatePlanningProfile({
        monthlyEssentialExpenses: Number(essentialExpenses),
        householdSize,
        primaryIncomeSource: incomeSource,
        riskFactor,
        currentEmergencyBuffer: Number(currentBuffer),
        targetEmergencyMonths: targetMonths,
      });
      showToast('success', 'Household planning preferences saved.');
    } catch (err: any) {
      showToast('error', err.message || 'Failed to save profile preferences.');
    } finally {
      setSavingProfile(false);
    }
  };

  const animatedTargetBuffer = useCountUp(calcResult?.targetBufferAmount ?? 0, 650);
  const animatedBufferProgress = useCountUp(calcResult?.progressPercent ?? 0, 650);
  const animatedNeedsRatio = useCountUp(analysis?.ratios.needs ?? 0, 600);
  const animatedWantsRatio = useCountUp(analysis?.ratios.wants ?? 0, 600);
  const animatedSavingsRatio = useCountUp(analysis?.ratios.savings ?? 0, 600);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="animate-fade-up">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gf-text tracking-tight">
          Household Financial Planning Support
        </h1>
        <p className="text-xs sm:text-sm text-gf-text-secondary mt-1">
          Guided 50/30/20 monthly allocation framework, emergency fund buffer calculator, and pattern-based educational tips.
        </p>
      </div>

      {/* Prominent Educational Advisory Notice */}
      <Alert type="info" title="Educational Planning Notice">
        GrihaFinance financial calculations, ratios, and spending pattern tips are designed for general educational awareness and personal budgeting assistance. They do not constitute certified statutory financial, tax, or investment advisory. Verify specifics with certified professionals and official government portals.
      </Alert>

      {loading ? (
        <div className="space-y-6 animate-fade-in" aria-busy="true" aria-label="Loading financial planning">
          <div className="bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card space-y-4">
            <Skeleton className="h-6 w-72" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Skeleton className="h-28 w-full" rounded="xl" />
              <Skeleton className="h-28 w-full" rounded="xl" />
              <Skeleton className="h-28 w-full" rounded="xl" />
            </div>
            <Skeleton className="h-3 w-full" rounded="full" />
          </div>
          <div className="bg-gf-card rounded-2xl border border-gf-border p-6 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3">
              <Skeleton className="h-10 w-full" rounded="xl" />
              <Skeleton className="h-10 w-full" rounded="xl" />
              <Skeleton className="h-10 w-full" rounded="xl" />
            </div>
            <div className="lg:col-span-7">
              <Skeleton className="h-64 w-full" rounded="2xl" />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* SECTION 1: Guided 50/30/20 Monthly Household Framework */}
          <Card hoverable className="animate-fade-up" style={{ animationDelay: '60ms' }}>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <PieIcon className="w-5 h-5 text-gf-accent" />
                  The 50/30/20 Household Rule Breakdown
                </CardTitle>
                <CardDescription>
                  A classic, time-tested framework to evaluate whether your household income is balanced across Needs, Wants, and Savings.
                </CardDescription>
              </div>
              {analysis && (
                <Badge variant="neutral" size="sm">
                  Current Month Cash Flow
                </Badge>
              )}
            </CardHeader>

            <CardContent className="space-y-6">
              {analysis && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Needs Card */}
                  <div
                    className={`p-4 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 ${
                      analysis.ratios.needs > 55
                        ? 'bg-amber-50/70 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30'
                        : 'bg-emerald-50/60 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                        50% Needs (Essentials)
                      </span>
                      <Badge variant={analysis.ratios.needs > 55 ? 'amber' : 'emerald'} size="sm">
                        Actual: {animatedNeedsRatio}%
                      </Badge>
                    </div>
                    <h4 className="text-xl font-extrabold text-gf-text tabular-nums">
                      {animatedNeedsRatio}% of Income
                    </h4>
                    <p className="text-xs text-gf-text-secondary mt-1 leading-relaxed">
                      Rent, groceries, utilities, school fees, transport, and routine medicines. Ideal target: around 50%.
                    </p>
                  </div>

                  {/* Wants Card */}
                  <div
                    className={`p-4 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 ${
                      analysis.ratios.wants > 30
                        ? 'bg-amber-50/70 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30'
                        : 'bg-emerald-50/60 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                        30% Wants (Discretionary)
                      </span>
                      <Badge variant={analysis.ratios.wants > 30 ? 'amber' : 'emerald'} size="sm">
                        Actual: {animatedWantsRatio}%
                      </Badge>
                    </div>
                    <h4 className="text-xl font-extrabold text-gf-text tabular-nums">
                      {animatedWantsRatio}% of Income
                    </h4>
                    <p className="text-xs text-gf-text-secondary mt-1 leading-relaxed">
                      Dining out, weekend cinema, shopping, hobbies, and digital subscriptions. Ideal target: capped at 30%.
                    </p>
                  </div>

                  {/* Savings Card */}
                  <div className="p-4 rounded-xl border bg-purple-50/60 dark:bg-purple-500/15 border-purple-200 dark:border-purple-500/30 transition-all duration-200 hover:-translate-y-0.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                        20% Savings & Debt Buffer
                      </span>
                      <Badge variant="blue" size="sm">
                        Actual: {animatedSavingsRatio}%
                      </Badge>
                    </div>
                    <h4 className="text-xl font-extrabold text-gf-text tabular-nums">
                      {animatedSavingsRatio}% of Income
                    </h4>
                    <p className="text-xs text-gf-text-secondary mt-1 leading-relaxed">
                      Emergency buffer deposits, PPF, Sukanya Samriddhi, mutual fund SIPs, or extra EMI pre-payments.
                    </p>
                  </div>
                </div>
              )}

              {/* Combined Animated Progress Bar */}
              {analysis && (
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-gf-text-secondary mb-1.5 tabular-nums">
                    <span>Household Income Distribution</span>
                    <span>
                      Needs {analysis.ratios.needs}% • Wants {analysis.ratios.wants}% • Savings {analysis.ratios.savings}%
                    </span>
                  </div>
                  <div className="w-full bg-gf-muted h-3 rounded-full flex overflow-hidden">
                    <div
                      className="bg-emerald-600 dark:bg-emerald-500 h-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ width: barsReady ? `${Math.min(100, analysis.ratios.needs)}%` : '0%' }}
                      title="Needs"
                    />
                    <div
                      className="bg-sky-500 h-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        width: barsReady
                          ? `${Math.min(100 - analysis.ratios.needs, analysis.ratios.wants)}%`
                          : '0%',
                      }}
                      title="Wants"
                    />
                    <div
                      className="bg-purple-600 dark:bg-purple-500 h-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        width: barsReady
                          ? `${Math.max(0, 100 - analysis.ratios.needs - analysis.ratios.wants)}%`
                          : '0%',
                      }}
                      title="Savings"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* SECTION 2: Emergency Fund Safety Buffer Calculator */}
          <Card hoverable className="animate-fade-up" style={{ animationDelay: '120ms' }}>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-gf-accent" />
                  Emergency Fund Safety Buffer Calculator
                </CardTitle>
                <CardDescription>
                  Calculate the recommended liquid buffer your family needs to comfortably weather unplanned events or income disruptions.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Form Inputs (5 cols) */}
                <form onSubmit={handleRunCalculation} className="lg:col-span-5 space-y-4">
                  <Input
                    label="Monthly Essential Expenses (₹)"
                    type="number"
                    value={essentialExpenses}
                    onChange={(e) => setEssentialExpenses(e.target.value)}
                    prefixIcon={<IndianRupee className="w-4 h-4" />}
                    helperText="Includes rent, groceries, medicines, loan EMIs, child fees"
                    required
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gf-text mb-1.5">
                        Household Size (Members)
                      </label>
                      <select
                        value={householdSize}
                        onChange={(e) => setHouseholdSize(Number(e.target.value))}
                        className="w-full text-xs sm:text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2.5 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Person' : 'Members'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gf-text mb-1.5">
                        Primary Income Type
                      </label>
                      <select
                        value={incomeSource}
                        onChange={(e) => setIncomeSource(e.target.value as any)}
                        className="w-full text-xs sm:text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2.5 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                      >
                        <option value="Salaried">Salaried (Predictable)</option>
                        <option value="Business/Self-Employed">Self-Employed / Freelance</option>
                        <option value="Mixed">Mixed Household Income</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gf-text mb-1.5">
                        Income Stability / Risk
                      </label>
                      <select
                        value={riskFactor}
                        onChange={(e) => setRiskFactor(e.target.value as any)}
                        className="w-full text-xs sm:text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2.5 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                      >
                        <option value="Low">Low Risk (Stable employment)</option>
                        <option value="Medium">Medium Risk (Standard)</option>
                        <option value="High">High Risk (Variable/Volatile)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gf-text mb-1.5">
                        Target Buffer Months
                      </label>
                      <select
                        value={targetMonths}
                        onChange={(e) => setTargetMonths(Number(e.target.value))}
                        className="w-full text-xs sm:text-sm rounded-xl border border-gf-border hover:border-gf-text-secondary/50 py-2.5 px-3 bg-gf-secondary text-gf-text transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-gf-accent/25 focus:border-gf-accent"
                      >
                        <option value={3}>3 Months (Minimal)</option>
                        <option value={6}>6 Months (Standard Recommended)</option>
                        <option value={9}>9 Months (Robust / Self-Employed)</option>
                        <option value={12}>12 Months (Maximum Security)</option>
                      </select>
                    </div>
                  </div>

                  <Input
                    label="Current Emergency Liquid Savings (₹)"
                    type="number"
                    value={currentBuffer}
                    onChange={(e) => setCurrentBuffer(e.target.value)}
                    prefixIcon={<IndianRupee className="w-4 h-4" />}
                    helperText="Savings accounts, sweep FDs, or liquid funds you can tap immediately"
                  />

                  <div className="flex items-center gap-2 pt-2">
                    <Button type="submit" variant="primary" size="sm" isLoading={calculating} className="flex-1">
                      Recalculate Buffer
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleSaveProfile}
                      isLoading={savingProfile}
                    >
                      Save Preferences
                    </Button>
                  </div>
                </form>

                {/* Calculation Output (7 cols) */}
                <div className="lg:col-span-7 bg-gf-muted/60 p-5 sm:p-6 rounded-2xl border border-gf-border flex flex-col justify-between space-y-5">
                  {calcResult ? (
                    <>
                      <div>
                        <div className="flex items-center justify-between pb-3 border-b border-gf-border">
                          <div>
                            <span className="text-xs font-bold text-gf-text-secondary uppercase tracking-wider">
                              Recommended Safety Cushion
                            </span>
                            <h3 className="text-2xl font-extrabold text-gf-text mt-0.5 tabular-nums">
                              ₹{animatedTargetBuffer.toLocaleString('en-IN')}
                            </h3>
                          </div>
                          <Badge variant="emerald" size="md">
                            {calcResult.selectedTargetMonths} Months of Essentials
                          </Badge>
                        </div>

                        {/* Smoothly Animated Progress Bar of Current Coverage */}
                        <div className="mt-4 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold text-gf-text-secondary tabular-nums">
                            <span>Current Buffer Funded</span>
                            <span>{animatedBufferProgress}%</span>
                          </div>
                          <div className="w-full bg-gf-border h-2.5 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                              style={{ width: barsReady ? `${calcResult.progressPercent}%` : '0%' }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-gf-text-secondary font-medium tabular-nums">
                            <span>
                              Current: ₹{calcResult.currentEmergencyBuffer.toLocaleString('en-IN')} ({calcResult.currentMonthsCovered} mos covered)
                            </span>
                            <span>
                              Gap to Target: ₹{calcResult.remainingToSave.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Planned Savings Options */}
                      <div className="space-y-2.5">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gf-text-secondary">
                          Structured Accumulation Paths to Bridge the Gap
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {calcResult.plans.map((p, idx) => (
                            <div
                              key={p.durationMonths}
                              className="p-3 rounded-xl bg-gf-card border border-gf-border text-xs flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card animate-fade-up"
                              style={{ animationDelay: `${idx * 50}ms` }}
                            >
                              <div>
                                <span className="font-bold text-gf-text block truncate">{p.label}</span>
                                <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400 mt-1 block tabular-nums">
                                  ₹{p.monthlyContribution.toLocaleString('en-IN')}
                                  <span className="text-xs font-normal text-gf-text-secondary">/mo</span>
                                </span>
                              </div>

                              <div className="pt-2 mt-2 border-t border-gf-border text-[11px] text-gf-text-secondary">
                                Reaches ₹{calcResult.targetBufferAmount.toLocaleString('en-IN')} in {p.durationMonths} months
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-100/60 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/30 text-xs text-emerald-950 dark:text-emerald-100 flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-emerald-900 dark:text-emerald-200 block mb-0.5">
                            Liquid Parking Best Practice:
                          </span>
                          Keep 1 month of expenses in your main household checking account with auto-sweep facility, and remaining buffer in instant-redemption liquid mutual funds or post office short-term deposits.
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="py-12 text-center text-xs text-gf-text-secondary">
                      Fill in your household parameters to compute safety fund milestones.
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECTION 3: Educational Pattern-Based Tips */}
          <Card hoverable className="animate-fade-up" style={{ animationDelay: '180ms' }}>
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-500" />
                  Household Spending Pattern Tips
                </CardTitle>
                <CardDescription>
                  Personalized educational tips generated automatically by analyzing your monthly transactions and budget ceilings.
                </CardDescription>
              </div>
              <Badge variant="amber" size="sm">
                Educational Feedback
              </Badge>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {tips.map((tip, idx) => {
                  const isHigh = tip.impact === 'HIGH';
                  const isMedium = tip.impact === 'MEDIUM';

                  return (
                    <div
                      key={tip.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 animate-fade-up ${
                        isHigh
                          ? 'bg-rose-50/60 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30'
                          : isMedium
                          ? 'bg-amber-50/60 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30'
                          : 'bg-gf-muted/60 border-gf-border'
                      }`}
                      style={{ animationDelay: `${180 + idx * 50}ms` }}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-gf-text-secondary">
                            {tip.category}
                          </span>
                          <Badge
                            variant={isHigh ? 'rose' : isMedium ? 'amber' : 'neutral'}
                            size="sm"
                          >
                            {tip.impact} Priority
                          </Badge>
                        </div>

                        <h4 className="text-sm font-bold text-gf-text mb-1">{tip.title}</h4>
                        <p className="text-xs text-gf-text-secondary leading-relaxed">{tip.body}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};
