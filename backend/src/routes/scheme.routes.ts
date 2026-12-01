import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

// GET all government schemes with search and category filtering (open or authenticated)
router.get('/', async (req, res: Response) => {
  try {
    const { search, category } = req.query;

    const where: any = {};

    if (category && typeof category === 'string' && category !== 'ALL') {
      where.category = category;
    }

    if (search && typeof search === 'string' && search.trim() !== '') {
      where.OR = [
        { name: { contains: search } },
        { shortDescription: { contains: search } },
        { purpose: { contains: search } },
        { benefits: { contains: search } },
      ];
    }

    const schemes = await prisma.governmentScheme.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    // Parse JSON fields safely
    const formatted = schemes.map((s) => ({
      ...s,
      eligibilityCriteria: (() => {
        try {
          return JSON.parse(s.eligibilityCriteria);
        } catch {
          return [s.eligibilityCriteria];
        }
      })(),
      requiredDocuments: (() => {
        try {
          return JSON.parse(s.requiredDocuments);
        } catch {
          return [s.requiredDocuments];
        }
      })(),
      prototypeDisclaimer: 'Notice: This educational prototype content is compiled from public informational notices. Do not treat as verified statutory guidance. Please refer to the official source link for latest gazette rules and state-specific criteria.',
    }));

    res.json({ success: true, count: formatted.length, schemes: formatted });
  } catch (error) {
    console.error('Fetch schemes error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch government schemes' });
  }
});

// GET saved schemes for current user
router.get('/saved', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const saved = await prisma.userSavedScheme.findMany({
      where: { userId: req.userId },
      include: { scheme: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = saved.map((item) => ({
      ...item,
      scheme: {
        ...item.scheme,
        eligibilityCriteria: (() => {
          try {
            return JSON.parse(item.scheme.eligibilityCriteria);
          } catch {
            return [item.scheme.eligibilityCriteria];
          }
        })(),
        requiredDocuments: (() => {
          try {
            return JSON.parse(item.scheme.requiredDocuments);
          } catch {
            return [item.scheme.requiredDocuments];
          }
        })(),
      },
    }));

    res.json({ success: true, count: formatted.length, savedSchemes: formatted });
  } catch (error) {
    console.error('Fetch saved schemes error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch saved schemes' });
  }
});

// SAVE/BOOKMARK a scheme
const saveSchemeSchema = z.object({
  status: z.enum(['EXPLORING', 'APPLIED', 'BENEFITING']).default('EXPLORING'),
  notes: z.string().optional(),
});

router.post('/:schemeId/save', authenticateToken, validateBody(saveSchemeSchema), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const schemeId = String(req.params.schemeId);
    const { status, notes } = req.body;

    const saved = await prisma.userSavedScheme.upsert({
      where: {
        userId_schemeId: {
          userId: req.userId!,
          schemeId,
        },
      },
      update: {
        status,
        notes,
      },
      create: {
        userId: req.userId!,
        schemeId,
        status,
        notes,
      },
    });

    res.json({ success: true, message: 'Scheme saved to household bookmarks', saved });
  } catch (error) {
    console.error('Save scheme error:', error);
    res.status(500).json({ success: false, message: 'Failed to save scheme' });
  }
});

// REMOVE saved scheme
router.delete('/:schemeId/save', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const schemeId = String(req.params.schemeId);

    await prisma.userSavedScheme.deleteMany({
      where: {
        userId: req.userId!,
        schemeId,
      },
    });

    res.json({ success: true, message: 'Scheme removed from saved bookmarks' });
  } catch (error) {
    console.error('Remove saved scheme error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove saved scheme' });
  }
});

// GET single scheme details
router.get('/:id', async (req, res: Response) => {
  try {
    const id = String(req.params.id);
    const scheme = await prisma.governmentScheme.findUnique({
      where: { id },
    });

    if (!scheme) {
      res.status(404).json({ success: false, message: 'Scheme not found' });
      return;
    }

    const formatted = {
      ...scheme,
      eligibilityCriteria: (() => {
        try {
          return JSON.parse(scheme.eligibilityCriteria);
        } catch {
          return [scheme.eligibilityCriteria];
        }
      })(),
      requiredDocuments: (() => {
        try {
          return JSON.parse(scheme.requiredDocuments);
        } catch {
          return [scheme.requiredDocuments];
        }
      })(),
      prototypeDisclaimer: 'Notice: This educational prototype content is compiled from public informational notices. Do not treat as verified statutory guidance. Please refer to the official source link for latest gazette rules and state-specific criteria.',
    };

    res.json({ success: true, scheme: formatted });
  } catch (error) {
    console.error('Fetch scheme detail error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch scheme details' });
  }
});

export default router;
