import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { optionalAuth, type AuthedRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const returns = await prisma.returnRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(returns);
  } catch (err) {
    console.error('Get returns error:', err);
    res.status(500).json({ error: 'Failed to load RMA requests.' });
  }
});

router.post('/', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const {
      orderNumber,
      customerName,
      location,
      itemName,
      originalSize,
      type,
      targetLabel,
      reason,
      dropOffMethod,
    } = req.body as {
      orderNumber?: string;
      customerName?: string;
      location?: string;
      itemName: string;
      originalSize: string;
      type?: 'exchange' | 'refund';
      targetLabel: string;
      reason: string;
      dropOffMethod?: string;
    };

    if (!itemName?.trim() || !reason?.trim()) {
      res.status(400).json({ error: 'Item name and reason are required.' });
      return;
    }

    const rmaNumber = `#RMA-${Math.floor(410 + Math.random() * 580)}`;
    const isRefund = type === 'refund';

    const created = await prisma.returnRequest.create({
      data: {
        rmaNumber,
        orderNumber: orderNumber || '#SH-90411',
        userId: req.user?.userId ?? null,
        customerName: customerName || 'Alex Mercer',
        location: location || 'New York, NY',
        itemName: itemName.trim(),
        originalSize: originalSize || 'US 9.5',
        type: isRefund ? 'refund' : 'exchange',
        targetLabel: targetLabel || 'US 10 →',
        reason: reason.trim(),
        dropOffMethod: dropOffMethod || 'Free Courier Doorstep Pickup',
        stockStatus: isRefund
          ? 'Inspected — Restockable'
          : '14 in stock (Res.)',
        stockTone: isRefund ? 'blue' : 'green',
        actionLabel: isRefund ? 'Issue Refund' : 'Approve & Ship',
        actionStyle: isRefund ? 'outline' : 'primary',
      },
    });

    res.status(201).json(created);
  } catch (err) {
    console.error('Create return error:', err);
    res.status(500).json({ error: 'Failed to submit exchange/return request.' });
  }
});

router.patch('/:id/process', async (req, res) => {
  try {
    const existing = await prisma.returnRequest.findUnique({
      where: { id: req.params.id },
    });

    if (!existing) {
      res.status(404).json({ error: 'RMA request not found.' });
      return;
    }

    const doneText =
      existing.actionLabel === 'Approve & Ship'
        ? 'Approved & Shipped'
        : existing.actionLabel === 'Issue Refund'
          ? 'Refund Issued'
          : 'Claim Processed';

    const updated = await prisma.returnRequest.update({
      where: { id: existing.id },
      data: { completedLabel: doneText },
    });

    res.json(updated);
  } catch (err) {
    console.error('Process return error:', err);
    res.status(500).json({ error: 'Failed to process RMA request.' });
  }
});

export default router;
