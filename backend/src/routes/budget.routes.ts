import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(authenticateToken);

const budgetSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  monthlyLimit: z.number().positive('Monthly limit must be positive'),
  month: z.number().int().min(1).max(12),
  year: z.number().int().min(2020).max(2050),
  alertThreshold: z.number().min(50).max(100).default(80),
});

// GET budgets for a given month and year with spending calculation and alerts
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const now = new Date();
    const month = req.query.month ? parseInt(req.query.month as string, 10) : now.getMonth() + 1;
    const year = req.query.year ? parseInt(req.query.year as string, 10) : now.getFullYear();

    const budgets = await prisma.budget.findMany({
      where: {
        userId: req.userId,
        month,
        year,
      },
    });

    // Get spending for each category in this month
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const expenseTransactions = await prisma.transaction.findMany({
      where: {
        userId: req.userId,
        type: 'EXPENSE',
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    const categorySpendingMap: Record<string, number> = {};
    for (const tx of expenseTransactions) {
      categorySpendingMap[tx.category] = (categorySpendingMap[tx.category] || 0) + tx.amount;
    }

    const budgetsWithStatus = budgets.map((b) => {
      const spent = categorySpendingMap[b.category] || 0;
      const percentUsed = b.monthlyLimit > 0 ? (spent / b.monthlyLimit) * 100 : 0;
      const remaining = Math.max(0, b.monthlyLimit - spent);
      let alertStatus: 'NORMAL' | 'WARNING' | 'EXCEEDED' = 'NORMAL';

      if (spent > b.monthlyLimit) {
        alertStatus = 'EXCEEDED';
      } else if (percentUsed >= b.alertThreshold) {
        alertStatus = 'WARNING';
      }

      return {
        ...b,
        spent: Math.round(spent * 100) / 100,
        remaining: Math.round(remaining * 100) / 100,
        percentUsed: Math.round(percentUsed * 10) / 10,
        alertStatus,
      };
    });

    const totalBudgeted = budgets.reduce((acc, b) => acc + b.monthlyLimit, 0);
    const totalSpent = Object.values(categorySpendingMap).reduce((acc, val) => acc + val, 0);

    res.json({
      success: true,
      month,
      year,
      summary: {
        totalBudgeted,
        totalSpent,
        totalRemaining: Math.max(0, totalBudgeted - totalSpent),
        overallPercentage: totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0,
      },
      budgets: budgetsWithStatus,
    });
  } catch (error) {
    console.error('Fetch budgets error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch budgets' });
  }
});

// CREATE or UPSERT a budget
router.post('/', validateBody(budgetSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { category, monthlyLimit, month, year, alertThreshold } = req.body;

    const budget = await prisma.budget.upsert({
      where: {
        userId_category_month_year: {
          userId: req.userId!,
          category,
          month,
          year,
        },
      },
      update: {
        monthlyLimit,
        alertThreshold: alertThreshold || 80,
      },
      create: {
        userId: req.userId!,
        category,
        monthlyLimit,
        month,
        year,
        alertThreshold: alertThreshold || 80,
      },
    });

    res.status(201).json({ success: true, message: 'Budget set successfully', budget });
  } catch (error) {
    console.error('Set budget error:', error);
    res.status(500).json({ success: false, message: 'Failed to set budget' });
  }
});

// UPDATE budget
router.put('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { monthlyLimit, alertThreshold } = req.body;

    const existing = await prisma.budget.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Budget not found' });
      return;
    }

    const updated = await prisma.budget.update({
      where: { id },
      data: {
        ...(monthlyLimit !== undefined && { monthlyLimit: Number(monthlyLimit) }),
        ...(alertThreshold !== undefined && { alertThreshold: Number(alertThreshold) }),
      },
    });

    res.json({ success: true, message: 'Budget updated successfully', budget: updated });
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({ success: false, message: 'Failed to update budget' });
  }
});

// DELETE budget
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.budget.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Budget not found' });
      return;
    }

    await prisma.budget.delete({ where: { id } });
    res.json({ success: true, message: 'Budget removed successfully' });
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete budget' });
  }
});

export default router;
