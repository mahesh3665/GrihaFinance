export interface User {
  id: string;
  name: string;
  email: string;
  currency: string;
  monthlyIncome: number;
  createdAt?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  amount: number;
  date: string;
  description: string;
  paymentMethod: string;
  isRecurring: boolean;
  billingFrequency?: 'MONTHLY' | 'YEARLY' | null;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  monthlyLimit: number;
  month: number;
  year: number;
  alertThreshold: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  alertStatus: 'NORMAL' | 'WARNING' | 'EXCEEDED';
  createdAt: string;
  updatedAt: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  monthlyPlannedContribution: number;
  deadline: string;
  category: string;
  color: string;
  remainingAmount: number;
  progressPercent: number;
  requiredMonthly: number;
  projectedMonths: number | null;
  projectedCompletionDate: string | null;
  onTrack: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  purpose: string;
  eligibilitySummary: string;
  eligibilityCriteria: string[];
  benefits: string;
  requiredDocuments: string[];
  officialSourceUrl: string;
  sponsor: string;
  isEducationalSample: boolean;
  prototypeDisclaimer?: string;
}

export interface UserSavedScheme {
  id: string;
  userId: string;
  schemeId: string;
  notes?: string | null;
  status: 'EXPLORING' | 'APPLIED' | 'BENEFITING';
  createdAt: string;
  scheme: GovernmentScheme;
}

export interface PlanningProfile {
  id: string;
  userId: string;
  monthlyEssentialExpenses: number;
  monthlyDiscretionaryExpenses: number;
  currentEmergencyBuffer: number;
  targetEmergencyMonths: number;
  householdSize: number;
  primaryIncomeSource: 'Salaried' | 'Business/Self-Employed' | 'Mixed';
  riskFactor: 'Low' | 'Medium' | 'High';
  notes?: string | null;
  updatedAt: string;
}

export interface EmergencyPlanOption {
  durationMonths: number;
  label: string;
  monthlyContribution: number;
}

export interface EmergencyCalcResult {
  recommendedMonths: number;
  selectedTargetMonths: number;
  monthlyEssentialExpenses: number;
  targetBufferAmount: number;
  currentEmergencyBuffer: number;
  currentMonthsCovered: number;
  remainingToSave: number;
  progressPercent: number;
  plans: EmergencyPlanOption[];
}

export interface FinancialTip {
  id: string;
  category: string;
  title: string;
  body: string;
  impact: 'HIGH' | 'MEDIUM' | 'INFO';
}

export interface DashboardOverview {
  monthlyIncome: number;
  monthlySpending: number;
  remainingBalance: number;
  savingsRate: number;
  totalSavingsTarget: number;
  totalSavingsCurrent: number;
  overallSavingsProgress: number;
  activeGoalsCount: number;
}

export interface DashboardData {
  currency: string;
  overview: DashboardOverview;
  categoryChartData: Array<{ category: string; amount: number }>;
  trendData: Array<{ monthName: string; income: number; expenses: number }>;
  upcomingBills: Transaction[];
  budgetAlerts: Array<{
    id: string;
    category: string;
    monthlyLimit: number;
    spent: number;
    percentUsed: number;
    isExceeded: boolean;
    isWarning: boolean;
  }>;
  recentTransactions: Transaction[];
}

export type ReportRangePreset = 'this_month' | '30d' | '90d' | '6m' | '12m' | 'custom';

export interface ReportTrendPoint {
  key: string;
  label: string;
  income: number;
  expenses: number;
  net: number;
  cumulativeNet: number;
}

export interface ReportCategoryItem {
  category: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  count: number;
  sharePercent: number;
}

export interface ReportPaymentItem {
  method: string;
  amount: number;
  count: number;
  sharePercent: number;
}

export interface ReportData {
  currency: string;
  range: {
    preset: ReportRangePreset;
    startDate: string;
    endDate: string;
    granularity: 'day' | 'month';
  };
  summary: {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
    savingsRate: number;
    averageDailySpend: number;
    transactionCount: number;
  };
  trendSeries: ReportTrendPoint[];
  categoryBreakdown: ReportCategoryItem[];
  paymentBreakdown: ReportPaymentItem[];
  availableCategories: string[];
}
