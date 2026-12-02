import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const promos = await prisma.promoCode.findMany({
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      promos.map((p) => ({
        ...p,
        redemptionsText:
          p.maxRedemptions > 0
            ? `${p.redemptions} / ${p.maxRedemptions} used`
            : `${p.redemptions} used`,
        progressPercent: Math.min(
          100,
          Math.max(2, Math.round((p.redemptions / (p.maxRedemptions || 500)) * 100))
        ),
      }))
    );
  } catch (err) {
    console.error('Get promos error:', err);
    res.status(500).json({ error: 'Failed to load promo codes.' });
  }
});

router.post('/validate', async (req, res) => {
  try {
    const { code, subtotal } = req.body as {
      code?: string;
      subtotal?: number;
    };

    if (!code?.trim()) {
      res.status(400).json({ error: 'Promo code is required.' });
      return;
    }

    const promo = await prisma.promoCode.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!promo || !promo.active) {
      res.status(404).json({ error: 'Invalid or inactive promo code.' });
      return;
    }

    const base = Number(subtotal) || 0;
    const discountAmount =
      promo.discountType === 'percent'
        ? Math.round(base * (promo.discountValue / 100) * 100) / 100
        : Math.min(base, promo.discountValue);

    res.json({
      valid: true,
      code: promo.code,
      rule: promo.rule,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      discountAmount,
    });
  } catch (err) {
    console.error('Validate promo error:', err);
    res.status(500).json({ error: 'Failed to validate promo code.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { code, rule, appliesTo, discountType, discountValue } = req.body as {
      code: string;
      rule: string;
      appliesTo?: string;
      discountType?: 'percent' | 'fixed';
      discountValue?: number;
    };

    const cleaned = code?.trim().toUpperCase();
    if (!cleaned || !rule?.trim()) {
      res.status(400).json({ error: 'Code and discount rule are required.' });
      return;
    }

    const created = await prisma.promoCode.create({
      data: {
        code: cleaned,
        rule: rule.trim(),
        appliesTo: appliesTo || 'All Footwear',
        discountType: discountType || 'percent',
        discountValue: Number(discountValue) || 15,
        expiryDate: 'Jan 31, 2027',
        active: true,
      },
    });

    res.status(201).json({
      ...created,
      redemptionsText: `0 / ${created.maxRedemptions} used`,
      progressPercent: 2,
    });
  } catch (err) {
    console.error('Create promo error:', err);
    res.status(500).json({ error: 'Failed to create promo code (may already exist).' });
  }
});

router.patch('/:id/toggle', async (req, res) => {
  try {
    const existing = await prisma.promoCode.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) {
      res.status(404).json({ error: 'Promo code not found.' });
      return;
    }

    const updated = await prisma.promoCode.update({
      where: { id: existing.id },
      data: { active: !existing.active },
    });

    res.json(updated);
  } catch (err) {
    console.error('Toggle promo error:', err);
    res.status(500).json({ error: 'Failed to toggle promo status.' });
  }
});

export default router;
