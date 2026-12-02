import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

const router = Router();

router.post('/restock-alerts', async (req, res) => {
  try {
    const { productSlug, productName, size, channel, contact } = req.body as {
      productSlug?: string;
      productName: string;
      size: string;
      channel?: 'email' | 'sms';
      contact: string;
    };

    if (!contact?.trim() || !productName?.trim()) {
      res.status(400).json({ error: 'Product name and contact are required.' });
      return;
    }

    const alert = await prisma.restockAlert.create({
      data: {
        productSlug: productSlug || 'aerostride-velocity-x',
        productName: productName.trim(),
        size: size || 'US 9.5',
        channel: channel || 'email',
        contact: contact.trim(),
      },
    });

    res.status(201).json(alert);
  } catch (err) {
    console.error('Restock alert error:', err);
    res.status(500).json({ error: 'Failed to subscribe to restock alert.' });
  }
});

router.post('/newsletter', async (req, res) => {
  try {
    const { email } = req.body as { email?: string };
    if (!email?.trim() || !email.includes('@')) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }

    const normalized = email.trim().toLowerCase();
    const sub = await prisma.newsletterSubscriber.upsert({
      where: { email: normalized },
      update: {},
      create: { email: normalized },
    });

    res.status(201).json({ subscribed: true, email: sub.email });
  } catch (err) {
    console.error('Newsletter error:', err);
    res.status(500).json({ error: 'Failed to subscribe to newsletter.' });
  }
});

export default router;
