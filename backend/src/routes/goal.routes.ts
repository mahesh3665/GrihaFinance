import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(authenticateToken);

const goalSchema = z.object({
  name: z.string().min(2, 'Goal name must be at least 2 characters'),
  targetAmount: z.number().positive('Target amount must be positive'),
  currentAmount: z.number().nonnegative().default(0),
  monthlyPlannedContribution: z.number().nonnegative().default(0),
  deadline: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Valid deadline date is required' }),
  category: z.string().default('General'),
  color: z.string().default('#10B981'),
});

const contributeSchema = z.object({
  amount: z.number().positive('Contribution amount must be positive'),
  recordAsTransaction: z.boolean().default(true),
  paymentMethod: z.string().default('Bank Transfer'),
});

// GET all goals with computed projections
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const goals = await prisma.savingsGoal.findMany({
      where: { userId: req.userId },
      orderBy: { deadline: 'asc' },
    });

    const now = new Date();

    const goalsWithProjections = goals.map((g) => {
      const remainingAmount = Math.max(0, g.targetAmount - g.currentAmount);
      const progressPercent = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
      const deadlineDate = new Date(g.deadline);
      const monthsUntilDeadline = Math.max(0.1, (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.4));

      // Calculate required monthly contribution to hit deadline
      const requiredMonthly = remainingAmount > 0 ? Math.ceil(remainingAmount / monthsUntilDeadline) : 0;

      // Calculate projection based on planned monthly contribution
      let projectedMonths: number | null = null;
      let projectedCompletionDate: Date | null = null;
      let onTrack = false;

      if (remainingAmount === 0) {
        onTrack = true;
      } else if (g.monthlyPlannedContribution > 0) {
        projectedMonths = Math.ceil(remainingAmount / g.monthlyPlannedContribution);
        projectedCompletionDate = new Date(now);
        projectedCompletionDate.setMonth(projectedCompletionDate.getMonth() + projectedMonths);
        onTrack = projectedCompletionDate <= deadlineDate;
      }

      return {
        ...g,
        remainingAmount,
        progressPercent,
        requiredMonthly,
        projectedMonths,
        projectedCompletionDate,
        onTrack,
      };
    });

    const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
    const totalCurrent = goals.reduce((acc, g) => acc + g.currentAmount, 0);
    const totalPlannedMonthly = goals.reduce((acc, g) => acc + g.monthlyPlannedContribution, 0);

    res.json({
      success: true,
      summary: {
        totalTarget,
        totalCurrent,
        totalRemaining: Math.max(0, totalTarget - totalCurrent),
        overallProgress: totalTarget > 0 ? Math.round((totalCurrent / totalTarget) * 100) : 0,
        totalPlannedMonthly,
      },
      goals: goalsWithProjections,
    });
  } catch (error) {
    console.error('Fetch savings goals error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch savings goals' });
  }
});

// CREATE goal
router.post('/', validateBody(goalSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, targetAmount, currentAmount, monthlyPlannedContribution, deadline, category, color } = req.body;

    const goal = await prisma.savingsGoal.create({
      data: {
        userId: req.userId!,
        name,
        targetAmount,
        currentAmount: currentAmount || 0,
        monthlyPlannedContribution: monthlyPlannedContribution || 0,
        deadline: new Date(deadline),
        category: category || 'General',
        color: color || '#10B981',
      },
    });

    res.status(201).json({ success: true, message: 'Savings goal created successfully', goal });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ success: false, message: 'Failed to create goal' });
  }
});

// CONTRIBUTE to goal
router.post('/:id/contribute', validateBody(contributeSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { amount, recordAsTransaction, paymentMethod } = req.body;

    const goal = await prisma.savingsGoal.findFirst({
      where: { id, userId: req.userId },
    });

    if (!goal) {
      res.status(404).json({ success: false, message: 'Goal not found' });
      return;
    }

    const updatedGoal = await prisma.savingsGoal.update({
      where: { id },
      data: {
        currentAmount: goal.currentAmount + amount,
      },
    });

    if (recordAsTransaction) {
      await prisma.transaction.create({
        data: {
          userId: req.userId!,
          type: 'EXPENSE',
          category: 'Investment & Savings',
          amount,
          date: new Date(),
          description: `Contribution to goal: ${goal.name}`,
          paymentMethod: paymentMethod || 'Bank Transfer',
        },
      });
    }

    res.json({
      success: true,
      message: `Contributed ₹${amount} towards ${goal.name}`,
      goal: updatedGoal,
    });
  } catch (error) {
    console.error('Contribute error:', error);
    res.status(500).json({ success: false, message: 'Failed to record contribution' });
  }
});

// UPDATE goal
router.put('/:id', validateBody(goalSchema.partial()), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.savingsGoal.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Goal not found' });
      return;
    }

    const updated = await prisma.savingsGoal.update({
      where: { id },
      data: {
        ...req.body,
        ...(req.body.deadline && { deadline: new Date(req.body.deadline) }),
      },
    });

    res.json({ success: true, message: 'Goal updated successfully', goal: updated });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ success: false, message: 'Failed to update goal' });
  }
});

// DELETE goal
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.savingsGoal.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Goal not found' });
      return;
    }

    await prisma.savingsGoal.delete({ where: { id } });
    res.json({ success: true, message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete goal' });
  }
});

export default router;
