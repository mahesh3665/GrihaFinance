import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
router.use(authenticateToken);

const planningProfileSchema = z.object({
  monthlyEssentialExpenses: z.number().nonnegative(),
  monthlyDiscretionaryExpenses: z.number().nonnegative(),
  currentEmergencyBuffer: z.number().nonnegative(),
  targetEmergencyMonths: z.number().int().min(1).max(24),
  householdSize: z.number().int().min(1).max(20),
  primaryIncomeSource: z.enum(['Salaried', 'Business/Self-Employed', 'Mixed']),
  riskFactor: z.enum(['Low', 'Medium', 'High']),
  notes: z.string().optional().nullable(),
});

const emergencyCalcSchema = z.object({
  monthlyEssentialExpenses: z.number().positive(),
  householdSize: z.number().int().min(1),
  primaryIncomeSource: z.enum(['Salaried', 'Business/Self-Employed', 'Mixed']),
  riskFactor: z.enum(['Low', 'Medium', 'High']),
  currentEmergencyBuffer: z.number().nonnegative().default(0),
  targetMonths: z.number().int().min(1).max(24).optional(),
});

// GET user planning profile
router.get('/profile', async (req: AuthenticatedRequest, res: Response) => {
  try {
    let profile = await prisma.planningProfile.findUnique({
      where: { userId: req.userId },
    });

    if (!profile) {
      // Create sensible default based on user
      const user = await prisma.user.findUnique({ where: { id: req.userId } });
      const income = user?.monthlyIncome || 50000;
      profile = await prisma.planningProfile.create({
        data: {
          userId: req.userId!,
          monthlyEssentialExpenses: income * 0.5,
          monthlyDiscretionaryExpenses: income * 0.25,
          currentEmergencyBuffer: income * 1.5,
          targetEmergencyMonths: 6,
          householdSize: 3,
          primaryIncomeSource: 'Salaried',
          riskFactor: 'Medium',
        },
      });
    }

    res.json({ success: true, profile });
  } catch (error) {
    console.error('Fetch planning profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch planning profile' });
  }
});

// UPDATE user planning profile
router.put('/profile', validateBody(planningProfileSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const profile = await prisma.planningProfile.upsert({
      where: { userId: req.userId },
      update: req.body,
      create: {
        userId: req.userId!,
        ...req.body,
      },
    });

    res.json({ success: true, message: 'Planning profile updated successfully', profile });
  } catch (error) {
    console.error('Update planning profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update planning profile' });
  }
});

// CALCULATE Emergency Fund buffer and milestones
router.post('/emergency-calculator', validateBody(emergencyCalcSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { monthlyEssentialExpenses, householdSize, primaryIncomeSource, riskFactor, currentEmergencyBuffer, targetMonths } = req.body;

    // Recommended months logic:
    // Salaried + Low risk: 3-6 months
    // Self-employed / Mixed: 6-9 months
    // High risk or large dependents: 9-12 months
    let calculatedRecommendedMonths = 6;
    if (primaryIncomeSource === 'Business/Self-Employed' || primaryIncomeSource === 'Mixed') {
      calculatedRecommendedMonths += 2;
    }
    if (householdSize >= 4) {
      calculatedRecommendedMonths += 1;
    }
    if (riskFactor === 'High') {
      calculatedRecommendedMonths += 2;
    } else if (riskFactor === 'Low' && primaryIncomeSource === 'Salaried') {
      calculatedRecommendedMonths = Math.max(3, calculatedRecommendedMonths - 2);
    }

    const finalTargetMonths = targetMonths || calculatedRecommendedMonths;
    const targetBufferAmount = monthlyEssentialExpenses * finalTargetMonths;
    const currentMonthsCovered = monthlyEssentialExpenses > 0 ? (currentEmergencyBuffer / monthlyEssentialExpenses) : 0;
    const remainingToSave = Math.max(0, targetBufferAmount - currentEmergencyBuffer);

    // Contribution scenarios: Reach goal in 6, 12, or 24 months
    const plans = [
      {
        durationMonths: 6,
        label: 'Accelerated Pace (6 Months)',
        monthlyContribution: Math.ceil(remainingToSave / 6),
      },
      {
        durationMonths: 12,
        label: 'Balanced Pace (12 Months)',
        monthlyContribution: Math.ceil(remainingToSave / 12),
      },
      {
        durationMonths: 24,
        label: 'Gentle Pace (24 Months)',
        monthlyContribution: Math.ceil(remainingToSave / 24),
      },
    ];

    res.json({
      success: true,
      calculation: {
        recommendedMonths: calculatedRecommendedMonths,
        selectedTargetMonths: finalTargetMonths,
        monthlyEssentialExpenses,
        targetBufferAmount,
        currentEmergencyBuffer,
        currentMonthsCovered: Math.round(currentMonthsCovered * 10) / 10,
        remainingToSave,
        progressPercent: targetBufferAmount > 0 ? Math.min(100, Math.round((currentEmergencyBuffer / targetBufferAmount) * 100)) : 100,
        plans,
      },
      disclaimer: 'Educational estimation only. Actual emergency requirements depend on individual job stability, medical health coverage, and specific liabilities.',
    });
  } catch (error) {
    console.error('Emergency calc error:', error);
    res.status(500).json({ success: false, message: 'Failed to calculate emergency fund' });
  }
});

// GET spending patterns analysis & tailored educational tips
router.get('/tips', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59, 999);

    const [transactions, budgets, user, profile] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          userId: req.userId,
          date: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      prisma.budget.findMany({
        where: {
          userId: req.userId,
          month: currentMonth,
          year: currentYear,
        },
      }),
      prisma.user.findUnique({ where: { id: req.userId } }),
      prisma.planningProfile.findUnique({ where: { userId: req.userId } }),
    ]);

    const totalIncome = transactions
      .filter((t) => t.type === 'INCOME')
      .reduce((sum, t) => sum + t.amount, 0) || (user?.monthlyIncome || 0);

    const totalExpense = transactions
      .filter((t) => t.type === 'EXPENSE')
      .reduce((sum, t) => sum + t.amount, 0);

    // Group expenses into Needs, Wants, and Savings
    const needsCategories = ['Housing & Rent', 'Groceries & Essentials', 'Utilities & Bills', 'Healthcare & Medical', 'Education & Children', 'Transport & Fuel'];
    const wantsCategories = ['Discretionary & Leisure', 'Shopping & Dining', 'Entertainment'];
    const savingsCategories = ['Investment & Savings', 'Mutual Funds', 'Emergency Reserve'];

    let needsSpend = 0;
    let wantsSpend = 0;
    let savingsSpend = 0;
    const categoryTotals: Record<string, number> = {};

    for (const t of transactions) {
      if (t.type === 'EXPENSE') {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        if (needsCategories.includes(t.category)) {
          needsSpend += t.amount;
        } else if (wantsCategories.includes(t.category)) {
          wantsSpend += t.amount;
        } else if (savingsCategories.includes(t.category)) {
          savingsSpend += t.amount;
        } else {
          needsSpend += t.amount; // default
        }
      }
    }

    const baselineIncome = totalIncome > 0 ? totalIncome : (needsSpend + wantsSpend + 10000);
    const needsRatio = Math.round((needsSpend / baselineIncome) * 100);
    const wantsRatio = Math.round((wantsSpend / baselineIncome) * 100);
    const savingsRatio = Math.round(((baselineIncome - totalExpense) / baselineIncome) * 100);

    // Generate educational tips
    const tips: Array<{ id: string; category: string; title: string; body: string; impact: 'HIGH' | 'MEDIUM' | 'INFO' }> = [];

    // 50/30/20 rule tip
    if (needsRatio > 55) {
      tips.push({
        id: 'rule-50-needs',
        category: 'Budget Structure',
        title: 'Needs consume over 50% of monthly income',
        body: `Your fixed essentials (rent, food, utilities, health) stand at ${needsRatio}% of income. In the classical 50/30/20 framework, keeping essentials near 50% protects your ability to absorb inflation and shocks. Review recurring subscriptions or energy tariffs.`,
        impact: 'HIGH',
      });
    } else {
      tips.push({
        id: 'rule-50-healthy',
        category: 'Budget Structure',
        title: 'Healthy Essential Spending Ratio',
        body: `Your essentials are well-contained at ${needsRatio}% of income. This creates reliable breathing room for systematic savings and family goals.`,
        impact: 'INFO',
      });
    }

    // Discretionary check
    if (wantsRatio > 30) {
      tips.push({
        id: 'wants-high',
        category: 'Discretionary Spending',
        title: 'Lifestyle and leisure spending is above 30%',
        body: `Discretionary expenses are currently around ${wantsRatio}% of income. Setting an upfront weekly cash envelope or separate digital wallet for dining and entertainment can keep non-essential spends on track.`,
        impact: 'MEDIUM',
      });
    }

    // Emergency buffer tip
    if (profile && profile.currentEmergencyBuffer < (profile.monthlyEssentialExpenses * 3)) {
      tips.push({
        id: 'emergency-cushion-tip',
        category: 'Safety Net',
        title: 'Prioritize building 3 months of liquid buffer',
        body: `Your current emergency buffer covers approximately ${(profile.currentEmergencyBuffer / Math.max(1, profile.monthlyEssentialExpenses)).toFixed(1)} months of essentials. Financial educators recommend parking 3 to 6 months in a high-yield sweep account or liquid mutual fund before undertaking illiquid investments.`,
        impact: 'HIGH',
      });
    }

    // Budget overages
    const exceededBudgets = budgets.filter((b) => (categoryTotals[b.category] || 0) > b.monthlyLimit);
    if (exceededBudgets.length > 0) {
      const names = exceededBudgets.map((b) => b.category).join(', ');
      tips.push({
        id: 'budget-exceeded',
        category: 'Active Alert',
        title: `Limit exceeded in: ${names}`,
        body: `You have passed 100% of the allocated ceiling in ${exceededBudgets.length} budget category. Consider shifting spare allowance from under-utilized categories to avoid drawing down savings.`,
        impact: 'HIGH',
      });
    }

    // Government scheme awareness tip
    tips.push({
      id: 'scheme-exploration',
      category: 'Government Schemes',
      title: 'Review Government Welfare & Subsidy Programs',
      body: 'Households can often offset high electricity costs or health insurance through programs like PM Surya Ghar (rooftop solar subsidies up to ₹78,000) or Ayushman Bharat. Explore our schemes directory for eligibility checklists.',
      impact: 'INFO',
    });

    res.json({
      success: true,
      analysis: {
        totalIncome: baselineIncome,
        totalExpense,
        ratios: {
          needs: needsRatio,
          wants: wantsRatio,
          savings: Math.max(0, savingsRatio),
        },
      },
      tips,
      disclaimer: 'Notice: All financial calculations and tips are provided strictly for educational purposes and do not constitute certified financial or investment advisory.',
    });
  } catch (error) {
    console.error('Fetch tips error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate financial tips' });
  }
});

export default router;
