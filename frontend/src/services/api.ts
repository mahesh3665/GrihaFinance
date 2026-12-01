import {
  User,
  Transaction,
  Budget,
  SavingsGoal,
  GovernmentScheme,
  UserSavedScheme,
  PlanningProfile,
  EmergencyCalcResult,
  FinancialTip,
  DashboardData,
  ReportData,
  ReportRangePreset,
} from '../types';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api';

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('griha_token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if ((response.status === 401 || response.status === 403) && token) {
        // Only clear if a token was provided and deemed invalid/expired by backend
        localStorage.removeItem('griha_token');
        localStorage.removeItem('griha_user');
      }
      const message = data.message || `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    return data as T;
  }

  // Auth endpoints
  async register(body: { name: string; email: string; password: string; monthlyIncome?: number; currency?: string }) {
    return this.request<{ success: boolean; token: string; user: User; message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async login(body: { email: string; password: string }) {
    return this.request<{ success: boolean; token: string; user: User; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async demoLogin() {
    return this.request<{ success: boolean; token: string; user: User; message: string }>('/auth/demo-login', {
      method: 'POST',
    });
  }

  async getMe() {
    return this.request<{ success: boolean; user: User }>('/auth/me');
  }

  // Dashboard endpoints
  async getDashboard() {
    return this.request<DashboardData & { success: boolean }>('/dashboard');
  }

  // Transaction endpoints
  async getTransactions(params?: { type?: string; category?: string; month?: number; year?: number; search?: string }) {
    const query = new URLSearchParams();
    if (params?.type && params.type !== 'ALL') query.append('type', params.type);
    if (params?.category && params.category !== 'ALL') query.append('category', params.category);
    if (params?.month) query.append('month', params.month.toString());
    if (params?.year) query.append('year', params.year.toString());
    if (params?.search) query.append('search', params.search);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return this.request<{ success: boolean; transactions: Transaction[]; count: number }>(`/transactions${queryString}`);
  }

  async getUpcomingBills() {
    return this.request<{ success: boolean; upcomingBills: Transaction[] }>('/transactions/upcoming-bills');
  }

  async createTransaction(body: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    return this.request<{ success: boolean; transaction: Transaction; message: string }>('/transactions', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateTransaction(id: string, body: Partial<Transaction>) {
    return this.request<{ success: boolean; transaction: Transaction; message: string }>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteTransaction(id: string) {
    return this.request<{ success: boolean; message: string }>(`/transactions/${id}`, {
      method: 'DELETE',
    });
  }

  // Budget endpoints
  async getBudgets(month?: number, year?: number) {
    const query = new URLSearchParams();
    if (month) query.append('month', month.toString());
    if (year) query.append('year', year.toString());
    const queryString = query.toString() ? `?${query.toString()}` : '';

    return this.request<{
      success: boolean;
      month: number;
      year: number;
      summary: { totalBudgeted: number; totalSpent: number; totalRemaining: number; overallPercentage: number };
      budgets: Budget[];
    }>(`/budgets${queryString}`);
  }

  async setBudget(body: { category: string; monthlyLimit: number; month: number; year: number; alertThreshold?: number }) {
    return this.request<{ success: boolean; budget: Budget; message: string }>('/budgets', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateBudget(id: string, body: { monthlyLimit?: number; alertThreshold?: number }) {
    return this.request<{ success: boolean; budget: Budget; message: string }>(`/budgets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteBudget(id: string) {
    return this.request<{ success: boolean; message: string }>(`/budgets/${id}`, {
      method: 'DELETE',
    });
  }

  // Savings Goal endpoints
  async getGoals() {
    return this.request<{
      success: boolean;
      summary: { totalTarget: number; totalCurrent: number; totalRemaining: number; overallProgress: number; totalPlannedMonthly: number };
      goals: SavingsGoal[];
    }>('/goals');
  }

  async createGoal(body: {
    name: string;
    targetAmount: number;
    currentAmount?: number;
    monthlyPlannedContribution?: number;
    deadline: string;
    category?: string;
    color?: string;
  }) {
    return this.request<{ success: boolean; goal: SavingsGoal; message: string }>('/goals', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateGoal(id: string, body: Partial<SavingsGoal>) {
    return this.request<{ success: boolean; goal: SavingsGoal; message: string }>(`/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteGoal(id: string) {
    return this.request<{ success: boolean; message: string }>(`/goals/${id}`, {
      method: 'DELETE',
    });
  }

  async contributeToGoal(id: string, body: { amount: number; recordAsTransaction?: boolean; paymentMethod?: string }) {
    return this.request<{ success: boolean; goal: SavingsGoal; message: string }>(`/goals/${id}/contribute`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  // Government Scheme endpoints
  async getSchemes(params?: { search?: string; category?: string }) {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.category && params.category !== 'ALL') query.append('category', params.category);
    const queryString = query.toString() ? `?${query.toString()}` : '';

    return this.request<{ success: boolean; schemes: GovernmentScheme[]; count: number }>(`/schemes${queryString}`);
  }

  async getSavedSchemes() {
    return this.request<{ success: boolean; savedSchemes: UserSavedScheme[]; count: number }>('/schemes/saved');
  }

  async saveScheme(schemeId: string, body: { status: 'EXPLORING' | 'APPLIED' | 'BENEFITING'; notes?: string }) {
    return this.request<{ success: boolean; saved: UserSavedScheme; message: string }>(`/schemes/${schemeId}/save`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async removeSavedScheme(schemeId: string) {
    return this.request<{ success: boolean; message: string }>(`/schemes/${schemeId}/save`, {
      method: 'DELETE',
    });
  }

  // Financial Planning & Calculator endpoints
  async getPlanningProfile() {
    return this.request<{ success: boolean; profile: PlanningProfile }>('/planning/profile');
  }

  async updatePlanningProfile(body: Partial<PlanningProfile>) {
    return this.request<{ success: boolean; profile: PlanningProfile; message: string }>('/planning/profile', {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async calculateEmergencyFund(body: {
    monthlyEssentialExpenses: number;
    householdSize: number;
    primaryIncomeSource: 'Salaried' | 'Business/Self-Employed' | 'Mixed';
    riskFactor: 'Low' | 'Medium' | 'High';
    currentEmergencyBuffer?: number;
    targetMonths?: number;
  }) {
    return this.request<{
      success: boolean;
      calculation: EmergencyCalcResult;
      disclaimer: string;
    }>('/planning/emergency-calculator', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async getFinancialTips() {
    return this.request<{
      success: boolean;
      analysis: {
        totalIncome: number;
        totalExpense: number;
        ratios: { needs: number; wants: number; savings: number };
      };
      tips: FinancialTip[];
      disclaimer: string;
    }>('/planning/tips');
  }

  // Reports & Analytics endpoint
  async getReports(params?: {
    range?: ReportRangePreset;
    startDate?: string;
    endDate?: string;
    type?: 'ALL' | 'INCOME' | 'EXPENSE';
    category?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.range) query.append('range', params.range);
    if (params?.startDate) query.append('startDate', params.startDate);
    if (params?.endDate) query.append('endDate', params.endDate);
    if (params?.type && params.type !== 'ALL') query.append('type', params.type);
    if (params?.category && params.category !== 'ALL') query.append('category', params.category);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    return this.request<ReportData & { success: boolean }>(`/reports${queryString}`);
  }
}

export const api = new ApiClient();
