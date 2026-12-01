import { Router, Response } from 'express';
import prisma from '../utils/prisma.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
router.use(authenticateToken);

type RangePreset = 'this_month' | '30d' | '90d' | '6m' | '12m' | 'custom';

function resolveDateRange(range: RangePreset, startParam?: string, endParam?: string) {
  const now = new Date();
  let startDate: Date;
  let endDate: Date;
  let granularity: 'day' | 'month' = 'day';

  switch (range) {
    case 'this_month': {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      granularity = 'day';
      break;
    }
    case '30d': {
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - 29);
      startDate.setHours(0, 0, 0, 0);
      granularity = 'day';
      break;
    }
    case '90d': {
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      startDate = new Date(endDate.getFullYear(), endDate.getMonth() - 2, 1, 0, 0, 0, 0);
      granularity = 'month';
      break;
    }
    case '6m': {
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      startDate = new Date(endDate.getFullYear(), endDate.getMonth() - 5, 1, 0, 0, 0, 0);
      granularity = 'month';
      break;
    }
    case '12m': {
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      startDate = new Date(endDate.getFullYear(), endDate.getMonth() - 11, 1, 0, 0, 0, 0);
      granularity = 'month';
      break;
    }
    case 'custom': {
      const parsedStart = startParam ? new Date(startParam) : null;
      const parsedEnd = endParam ? new Date(endParam) : null;
      if (!parsedStart || isNaN(parsedStart.getTime()) || !parsedEnd || isNaN(parsedEnd.getTime())) {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      } else {
        startDate = new Date(parsedStart);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(parsedEnd);
        endDate.setHours(23, 59, 59, 999);
      }
      const diffDays = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
      granularity = diffDays > 62 ? 'month' : 'day';
      break;
    }
    default: {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      granularity = 'day';
    }
  }

  return { startDate, endDate, granularity };
}

// GET comprehensive financial analytics & report data derived strictly from database records
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const rangeParam = (req.query.range as RangePreset) || 'this_month';
    const typeFilter = (req.query.type as string) || 'ALL';
    const categoryFilter = (req.query.category as string) || 'ALL';

    const { startDate, endDate, granularity } = resolveDateRange(
      rangeParam,
      req.query.startDate as string | undefined,
      req.query.endDate as string | undefined
    );

    if (startDate > endDate) {
      res.status(400).json({
        success: false,
        message: 'Start date must be earlier than or equal to end date.',
      });
      return;
    }

    const [user, allUserCategories, rangeTransactions] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { currency: true },
      }),
      prisma.transaction.findMany({
        where: { userId },
        select: { category: true },
        distinct: ['category'],
        orderBy: { category: 'asc' },
      }),
      prisma.transaction.findMany({
        where: {
          userId,
          date: { gte: startDate, lte: endDate },
          ...(typeFilter === 'INCOME' || typeFilter === 'EXPENSE' ? { type: typeFilter } : {}),
          ...(categoryFilter !== 'ALL' ? { category: categoryFilter } : {}),
        },
        orderBy: { date: 'asc' },
      }),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    const categoryMap: Record<string, { amount: number; count: number; type: 'INCOME' | 'EXPENSE' }> = {};
    const paymentMap: Record<string, { amount: number; count: number }> = {};

    for (const tx of rangeTransactions) {
      if (tx.type === 'INCOME') {
        totalIncome += tx.amount;
      } else if (tx.type === 'EXPENSE') {
        totalExpenses += tx.amount;
      }

      if (!categoryMap[tx.category]) {
        categoryMap[tx.category] = {
          amount: 0,
          count: 0,
          type: tx.type === 'INCOME' ? 'INCOME' : 'EXPENSE',
        };
      }
      categoryMap[tx.category].amount += tx.amount;
      categoryMap[tx.category].count += 1;

      if (tx.type === 'EXPENSE') {
        if (!paymentMap[tx.paymentMethod]) {
          paymentMap[tx.paymentMethod] = { amount: 0, count: 0 };
        }
        paymentMap[tx.paymentMethod].amount += tx.amount;
        paymentMap[tx.paymentMethod].count += 1;
      }
    }

    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;
    const daysInRange = Math.max(
      1,
      Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    );
    const averageDailySpend = Math.round(totalExpenses / daysInRange);

    // Build chronological trend buckets with actual data only
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const buckets: Array<{ key: string; label: string; income: number; expenses: number; net: number; cumulativeNet: number }> = [];
    const bucketIndex: Record<string, number> = {};

    if (granularity === 'month') {
      const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
      const limit = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
      while (cursor <= limit) {
        const y = cursor.getFullYear();
        const m = cursor.getMonth();
        const key = `${y}-${String(m + 1).padStart(2, '0')}`;
        const label = `${monthNames[m]} '${String(y).slice(-2)}`;
        bucketIndex[key] = buckets.length;
        buckets.push({ key, label, income: 0, expenses: 0, net: 0, cumulativeNet: 0 });
        cursor.setMonth(cursor.getMonth() + 1);
      }
    } else {
      const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
      const limit = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
      while (cursor <= limit) {
        const y = cursor.getFullYear();
        const m = cursor.getMonth();
        const d = cursor.getDate();
        const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const label = `${d} ${monthNames[m]}`;
        bucketIndex[key] = buckets.length;
        buckets.push({ key, label, income: 0, expenses: 0, net: 0, cumulativeNet: 0 });
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    for (const tx of rangeTransactions) {
      const d = new Date(tx.date);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const key = granularity === 'month' ? `${y}-${m}` : `${y}-${m}-${day}`;
      const idx = bucketIndex[key];
      if (idx !== undefined) {
        if (tx.type === 'INCOME') {
          buckets[idx].income += tx.amount;
        } else {
          buckets[idx].expenses += tx.amount;
        }
      }
    }

    let runningNet = 0;
    for (const b of buckets) {
      b.income = Math.round(b.income);
      b.expenses = Math.round(b.expenses);
      b.net = b.income - b.expenses;
      runningNet += b.net;
      b.cumulativeNet = runningNet;
    }

    // Category Breakdown sorted descending by amount
    const breakdownDenom =
      typeFilter === 'INCOME'
        ? totalIncome
        : typeFilter === 'EXPENSE'
        ? totalExpenses
        : totalExpenses > 0
        ? totalExpenses
        : totalIncome;

    const categoryBreakdown = Object.entries(categoryMap)
      .filter(([, info]) => (typeFilter === 'ALL' ? info.type === 'EXPENSE' : true))
      .map(([category, info]) => ({
        category,
        type: info.type,
        amount: Math.round(info.amount),
        count: info.count,
        sharePercent: breakdownDenom > 0 ? Math.round((info.amount / breakdownDenom) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    const paymentBreakdown = Object.entries(paymentMap)
      .map(([method, info]) => ({
        method,
        amount: Math.round(info.amount),
        count: info.count,
        sharePercent: totalExpenses > 0 ? Math.round((info.amount / totalExpenses) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    res.json({
      success: true,
      currency: user?.currency || '₹',
      range: {
        preset: rangeParam,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        granularity,
      },
      summary: {
        totalIncome: Math.round(totalIncome),
        totalExpenses: Math.round(totalExpenses),
        netSavings: Math.round(netSavings),
        savingsRate,
        averageDailySpend,
        transactionCount: rangeTransactions.length,
      },
      trendSeries: buckets,
      categoryBreakdown,
      paymentBreakdown,
      availableCategories: allUserCategories.map((c) => c.category),
    });
  } catch (error) {
    console.error('Fetch reports error:', error);
    res.status(500).json({ success: false, message: 'Failed to compute financial reports' });
  }
});

export default router;
