import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { optionalAuth, type AuthedRequest } from '../middleware/auth.js';

const router = Router();

async function resolveUserId(req: AuthedRequest): Promise<string | null> {
  if (req.user?.userId) return req.user.userId;
  const demo = await prisma.user.findUnique({
    where: { email: 'alex.mercer@stride.io' },
  });
  return demo?.id ?? null;
}

router.get('/', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = await resolveUserId(req);
    const addresses = await prisma.address.findMany({
      where: userId ? { userId } : undefined,
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(addresses);
  } catch (err) {
    console.error('Get addresses error:', err);
    res.status(500).json({ error: 'Failed to load saved addresses.' });
  }
});

router.post('/', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = await resolveUserId(req);
    const { label, recipient, line1, cityStateZip, phone, isDefault } =
      req.body as {
        label?: string;
        recipient: string;
        line1: string;
        cityStateZip: string;
        phone?: string;
        isDefault?: boolean;
      };

    if (!recipient?.trim() || !line1?.trim() || !cityStateZip?.trim()) {
      res.status(400).json({
        error: 'Recipient, street address, and city/state/ZIP are required.',
      });
      return;
    }

    if (isDefault && userId) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    const existingCount = await prisma.address.count({
      where: userId ? { userId } : undefined,
    });

    const created = await prisma.address.create({
      data: {
        userId,
        label: label?.trim() || 'Home',
        recipient: recipient.trim(),
        line1: line1.trim(),
        cityStateZip: cityStateZip.trim(),
        phone: phone?.trim() || '+1 (212) 555-0100',
        isDefault: Boolean(isDefault) || existingCount === 0,
      },
    });

    res.status(201).json(created);
  } catch (err) {
    console.error('Create address error:', err);
    res.status(500).json({ error: 'Failed to save address.' });
  }
});

router.patch('/:id/default', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = await resolveUserId(req);
    if (userId) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    const updated = await prisma.address.update({
      where: { id: String(req.params.id) },
      data: { isDefault: true },
    });

    res.json(updated);
  } catch (err) {
    console.error('Set default address error:', err);
    res.status(500).json({ error: 'Failed to update default address.' });
  }
});

router.delete('/:id', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const id = String(req.params.id);
    const deleted = await prisma.address.delete({
      where: { id },
    });

    if (deleted.isDefault && deleted.userId) {
      const nextFirst = await prisma.address.findFirst({
        where: { userId: deleted.userId },
        orderBy: { createdAt: 'desc' },
      });
      if (nextFirst) {
        await prisma.address.update({
          where: { id: nextFirst.id },
          data: { isDefault: true },
        });
      }
    }

    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    console.error('Delete address error:', err);
    res.status(500).json({ error: 'Failed to delete address.' });
  }
});

export default router;
