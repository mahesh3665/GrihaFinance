import { Router, Response } from 'express';
import prisma from '../utils/prisma.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
router.use(authenticateToken);

// GET comprehensive dashboard stats and charts
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

    // Fetch transactions, budgets, goals, and user
    const [user, transactionsThisMonth, budgets, goals, upcomingBills] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, currency: true, monthlyIncome: true },
      }),
      prisma.transaction.findMany({
        where: {
          userId,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        orderBy: { date: 'desc' },
      }),
      prisma.budget.findMany({
        where: { userId, month: currentMonth, year: currentYear },
      }),
      prisma.savingsGoal.findMany({
        where: { userId },
        orderBy: { deadline: 'asc' },
      }),
      prisma.transaction.findMany({
        where: {
          userId,
          type: 'EXPENSE',
          date: {
            gte: now,
            lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
          },
        },
        orderBy: { date: 'asc' },
        take: 5,
      }),
    ]);

    // Calculate income and spending for current month
    let monthlyIncome = 0;
    let monthlySpending = 0;
    const categorySpending: Record<string, number> = {};

    for (const t of transactionsThisMonth) {
      if (t.type === 'INCOME') {
        monthlyIncome += t.amount;
      } else if (t.type === 'EXPENSE') {
        monthlySpending += t.amount;
        categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
      }
    }

    // If no explicit income transaction logged yet this month, fallback to user profile monthlyIncome
    if (monthlyIncome === 0 && user?.monthlyIncome) {
      monthlyIncome = user.monthlyIncome;
    }

    const remainingBalance = monthlyIncome - monthlySpending;

    // Category breakdown chart data
    const categoryChartData = Object.entries(categorySpending).map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
    }));

    // Calculate budget alerts
    const budgetAlerts = budgets
      .map((b) => {
        const spent = categorySpending[b.category] || 0;
        const percentUsed = b.monthlyLimit > 0 ? (spent / b.monthlyLimit) * 100 : 0;
        return {
          id: b.id,
          category: b.category,
          monthlyLimit: b.monthlyLimit,
          spent: Math.round(spent),
          percentUsed: Math.round(percentUsed),
          isExceeded: spent > b.monthlyLimit,
          isWarning: percentUsed >= b.alertThreshold && spent <= b.monthlyLimit,
        };
      })
      .filter((b) => b.isExceeded || b.isWarning);

    // Savings progress summary
    const totalSavingsTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSavingsCurrent = goals.reduce((sum, g) => sum + g.currentAmount, 0);
    const overallSavingsProgress = totalSavingsTarget > 0 ? Math.round((totalSavingsCurrent / totalSavingsTarget) * 100) : 0;

    // Six-month Income vs Expenses chart data aggregated strictly from real transactions
    const sixMonthsStart = new Date(currentYear, currentMonth - 6, 1, 0, 0, 0, 0);
    const sixMonthTransactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: sixMonthsStart, lte: endOfMonth },
      },
      select: { type: true, amount: true, date: true },
    });

    const monthlyTotals: Record<string, { income: number; expenses: number }> = {};
    for (const tx of sixMonthTransactions) {
      const d = new Date(tx.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!monthlyTotals[key]) {
        monthlyTotals[key] = { income: 0, expenses: 0 };
      }
      if (tx.type === 'INCOME') {
        monthlyTotals[key].income += tx.amount;
      } else if (tx.type === 'EXPENSE') {
        monthlyTotals[key].expenses += tx.amount;
      }
    }

    const trendData: Array<{ monthName: string; income: number; expenses: number }> = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - 1 - i, 1);
      const mIdx = d.getMonth();
      const y = d.getFullYear();
      const key = `${y}-${mIdx}`;
      const mName = `${monthNames[mIdx]} ${y === currentYear ? '' : "'" + y.toString().slice(-2)}`.trim();

      if (i === 0) {
        trendData.push({
          monthName: mName,
          income: Math.round(monthlyIncome),
          expenses: Math.round(monthlySpending),
        });
      } else {
        const bucket = monthlyTotals[key] || { income: 0, expenses: 0 };
        trendData.push({
          monthName: mName,
          income: Math.round(bucket.income),
          expenses: Math.round(bucket.expenses),
        });
      }
    }

    res.json({
      success: true,
      currency: user?.currency || '₹',
      overview: {
        monthlyIncome,
        monthlySpending,
        remainingBalance,
        savingsRate: monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlySpending) / monthlyIncome) * 100) : 0,
        totalSavingsTarget,
        totalSavingsCurrent,
        overallSavingsProgress,
        activeGoalsCount: goals.length,
      },
      categoryChartData,
      trendData,
      upcomingBills,
      budgetAlerts,
      recentTransactions: transactionsThisMonth.slice(0, 6),
    });
  } catch (error) {
    console.error('Fetch dashboard error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
  }
});

export default router;
