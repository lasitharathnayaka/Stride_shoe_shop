import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { optionalAuth, type AuthedRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const { email, orderNumber } = req.query as {
      email?: string;
      orderNumber?: string;
    };

    if (orderNumber?.trim()) {
      const normalized = orderNumber.trim().startsWith('#')
        ? orderNumber.trim().toUpperCase()
        : `#${orderNumber.trim().toUpperCase()}`;
      const order = await prisma.order.findUnique({
        where: { orderNumber: normalized },
        include: { items: true },
      });
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      res.json({
        ...order,
        timeline: JSON.parse(order.timelineJson),
      });
      return;
    }

    const where = email?.trim()
      ? { customerEmail: email.trim().toLowerCase() }
      : undefined;

    const orders = await prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json(
      orders.map((o) => ({
        ...o,
        timeline: JSON.parse(o.timelineJson),
      }))
    );
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ error: 'Failed to load orders.' });
  }
});

router.post('/', optionalAuth, async (req: AuthedRequest, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      shippingCity,
      shippingMethod,
      paymentMethod,
      subtotal,
      discount,
      shippingCost,
      tax,
      total,
      promoCode,
      items,
    } = req.body as {
      customerName: string;
      customerEmail: string;
      customerPhone?: string;
      shippingAddress: string;
      shippingCity: string;
      shippingMethod?: string;
      paymentMethod?: string;
      subtotal: number;
      discount?: number;
      shippingCost?: number;
      tax?: number;
      total: number;
      promoCode?: string;
      items: {
        name: string;
        brandLabel?: string;
        size: string;
        color?: string;
        qty: number;
        price: number;
        image: string;
      }[];
    };

    if (!customerName?.trim() || !customerEmail?.trim() || !items?.length) {
      res.status(400).json({
        error: 'Customer name, email, and at least one order item are required.',
      });
      return;
    }

    const randomNum = Math.floor(10000 + Math.random() * 89999);
    const orderNumber = `#SH-${randomNum}`;
    const trackingNumber = `TRK-${Math.floor(10000000 + Math.random() * 89999999)}`;

    const nowTime = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const timeline = [
      {
        id: `tl-${Date.now()}-1`,
        title: 'Stock Reserved',
        time: nowTime,
        description: `Inventory allocated for ${items.length} line item(s).`,
      },
      {
        id: `tl-${Date.now()}-2`,
        title: 'Payment Captured',
        time: nowTime,
        description: `Authorized via ${paymentMethod ?? 'Card'} (Rs. ${Math.round(Number(total) * 300).toLocaleString('en-LK')} LKR).`,
      },
      {
        id: `tl-${Date.now()}-3`,
        title: 'Order Placed',
        time: nowTime,
        description: 'Checkout completed from STRIDE storefront.',
        solid: true,
      },
    ];

    if (promoCode?.trim()) {
      await prisma.promoCode.updateMany({
        where: { code: promoCode.trim().toUpperCase(), active: true },
        data: { redemptions: { increment: 1 } },
      });
    }

    const created = await prisma.order.create({
      data: {
        orderNumber,
        userId: req.user?.userId ?? null,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: customerPhone?.trim() ?? '',
        shippingAddress: shippingAddress?.trim() || '452 Broome Street',
        shippingCity: shippingCity?.trim() || 'New York, NY 10013',
        shippingMethod: shippingMethod || 'Express Next-Day',
        paymentMethod: paymentMethod || 'Visa •••• 8892',
        subtotal: Number(subtotal) || 0,
        discount: Number(discount) || 0,
        shippingCost: Number(shippingCost) || 0,
        tax: Number(tax) || 0,
        total: Number(total) || 0,
        status: 'Ready to Pack',
        carrier: 'DHL Express Worldwide',
        trackingNumber,
        timelineJson: JSON.stringify(timeline),
        items: {
          create: items.map((item) => ({
            productName: item.name,
            brandLabel: item.brandLabel || 'STRIDE STUDIO',
            size: item.size,
            color: item.color || 'Volt Black',
            qty: Number(item.qty) || 1,
            price: Number(item.price) || 0,
            image: item.image,
            bin: 'Bin: Aisle 4 • Shelf B2',
            scanned: false,
          })),
        },
      },
      include: { items: true },
    });

    res.status(201).json({
      ...created,
      timeline,
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Failed to place order.' });
  }
});

router.patch('/:orderNumber/fulfill', async (req, res) => {
  try {
    const rawNum = decodeURIComponent(req.params.orderNumber);
    const orderNumber = rawNum.startsWith('#') ? rawNum : `#${rawNum}`;

    const { status, carrier, trackingNumber, scannedItemId, scanned } =
      req.body as {
        status?: string;
        carrier?: string;
        trackingNumber?: string;
        scannedItemId?: string;
        scanned?: boolean;
      };

    const existing = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });

    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    if (scannedItemId !== undefined && scanned !== undefined) {
      await prisma.orderItem.update({
        where: { id: scannedItemId },
        data: { scanned },
      });
    }

    const timeline = JSON.parse(existing.timelineJson) as {
      id: string;
      title: string;
      time: string;
      description: string;
      solid?: boolean;
    }[];

    if (status === 'Shipped' && existing.status !== 'Shipped') {
      timeline.unshift({
        id: `tl-${Date.now()}`,
        title: 'Dispatched & Customer Notified',
        time: 'Just now',
        description: `Handed off to ${carrier ?? existing.carrier} (${trackingNumber ?? existing.trackingNumber}). Tracking email sent to ${existing.customerEmail}.`,
      });
    }

    const updated = await prisma.order.update({
      where: { orderNumber },
      data: {
        status: status ?? existing.status,
        carrier: carrier ?? existing.carrier,
        trackingNumber: trackingNumber ?? existing.trackingNumber,
        timelineJson: JSON.stringify(timeline),
      },
      include: { items: true },
    });

    res.json({
      ...updated,
      timeline,
    });
  } catch (err) {
    console.error('Fulfill order error:', err);
    res.status(500).json({ error: 'Failed to update order fulfillment.' });
  }
});

export default router;
