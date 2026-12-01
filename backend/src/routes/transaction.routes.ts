import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

// Apply auth to all transaction endpoints
router.use(authenticateToken);

const transactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1, 'Category is required'),
  amount: z.number().positive('Amount must be positive'),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: 'Valid date is required' }),
  description: z.string().min(1, 'Description is required'),
  paymentMethod: z.string().default('UPI'),
  isRecurring: z.boolean().default(false),
  billingFrequency: z.enum(['MONTHLY', 'YEARLY']).nullable().optional(),
});

// GET all transactions with filters
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { type, category, month, year, search } = req.query;

    const where: any = { userId: req.userId };

    if (type && (type === 'INCOME' || type === 'EXPENSE')) {
      where.type = type;
    }

    if (category && typeof category === 'string' && category !== 'ALL') {
      where.category = category;
    }

    if (month && year) {
      const m = parseInt(month as string, 10);
      const y = parseInt(year as string, 10);
      const startOfMonth = new Date(y, m - 1, 1);
      const endOfMonth = new Date(y, m, 0, 23, 59, 59, 999);
      where.date = {
        gte: startOfMonth,
        lte: endOfMonth,
      };
    }

    if (search && typeof search === 'string') {
      where.OR = [
        { description: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    res.json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    console.error('Fetch transactions error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
  }
});

// GET upcoming bills
router.get('/upcoming-bills', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const now = new Date();
    const thirtyDaysAhead = new Date();
    thirtyDaysAhead.setDate(now.getDate() + 30);

    const upcomingBills = await prisma.transaction.findMany({
      where: {
        userId: req.userId,
        type: 'EXPENSE',
        date: {
          gte: now,
          lte: thirtyDaysAhead,
        },
      },
      orderBy: { date: 'asc' },
    });

    res.json({ success: true, upcomingBills });
  } catch (error) {
    console.error('Fetch upcoming bills error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch upcoming bills' });
  }
});

// CREATE a transaction
router.post('/', validateBody(transactionSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { type, category, amount, date, description, paymentMethod, isRecurring, billingFrequency } = req.body;

    const transaction = await prisma.transaction.create({
      data: {
        userId: req.userId!,
        type,
        category,
        amount,
        date: new Date(date),
        description,
        paymentMethod: paymentMethod || 'UPI',
        isRecurring: isRecurring || false,
        billingFrequency: billingFrequency || null,
      },
    });

    res.status(201).json({ success: true, message: 'Transaction recorded successfully', transaction });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ success: false, message: 'Failed to create transaction' });
  }
});

// UPDATE a transaction
router.put('/:id', validateBody(transactionSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);
    const { type, category, amount, date, description, paymentMethod, isRecurring, billingFrequency } = req.body;

    const existing = await prisma.transaction.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Transaction not found or unauthorized' });
      return;
    }

    const updated = await prisma.transaction.update({
      where: { id },
      data: {
        type,
        category,
        amount,
        date: new Date(date),
        description,
        paymentMethod,
        isRecurring,
        billingFrequency,
      },
    });

    res.json({ success: true, message: 'Transaction updated successfully', transaction: updated });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ success: false, message: 'Failed to update transaction' });
  }
});

// DELETE a transaction
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = String(req.params.id);

    const existing = await prisma.transaction.findFirst({
      where: { id, userId: req.userId },
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Transaction not found or unauthorized' });
      return;
    }

    await prisma.transaction.delete({
      where: { id },
    });

    res.json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete transaction' });
  }
});

export default router;
