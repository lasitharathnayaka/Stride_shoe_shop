import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const MATRIX_SIZES = [
  'US 7',
  'US 8',
  'US 8.5',
  'US 9',
  'US 9.5',
  'US 10',
  'US 10.5',
  'US 11',
  'US 12',
];

async function main() {
  console.log('Seeding STRIDE SQLite database...');

  // 1. Seed Users (Demo Member + Admin)
  const memberHash = await bcrypt.hash('stride123', 10);
  const adminHash = await bcrypt.hash('admin123', 10);

  const member = await prisma.user.upsert({
    where: { email: 'alex.mercer@stride.io' },
    update: {},
    create: {
      name: 'Alex Mercer',
      email: 'alex.mercer@stride.io',
      passwordHash: memberHash,
      role: 'CUSTOMER',
      tier: 'Insider Elite',
      points: 2450,
      fitProfile: 'US 9.5',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@stride.io' },
    update: {},
    create: {
      name: 'Alex Vance',
      email: 'admin@stride.io',
      passwordHash: adminHash,
      role: 'ADMIN',
      tier: 'Ops Director',
      points: 9999,
      fitProfile: 'US 10',
    },
  });

  // 2. Seed Default Saved Addresses for Alex Mercer
  const existingAddrCount = await prisma.address.count({
    where: { userId: member.id },
  });
  if (existingAddrCount === 0) {
    await prisma.address.createMany({
      data: [
        {
          userId: member.id,
          label: 'Home',
          recipient: 'Alex Mercer',
          line1: '452 Broome Street, 3rd Floor',
          cityStateZip: 'New York, NY 10013',
          phone: '+1 (212) 555-8392',
          isDefault: true,
        },
        {
          userId: member.id,
          label: 'Studio Office',
          recipient: 'Alex Mercer',
          line1: '88 Crosby Street, Suite 5A',
          cityStateZip: 'New York, NY 10012',
          phone: '+1 (212) 555-0194',
          isDefault: false,
        },
      ],
    });
  }

  // 3. Seed Full Footwear Catalog + Variants
  const seedProducts = [
    {
      slug: 'aerostride-velocity-x',
      sku: 'AS-VX-BASE-001',
      name: 'AeroStride Velocity X',
      brandLabel: 'STRIDE LAB',
      brand: 'Stride Lab',
      subtitle: 'Flagship Carbon Marathon Racer',
      category: 'Running',
      description:
        'Engineered for explosive energy return and lightweight endurance. Featuring a full-length carbon plate encased in nitrogen-infused foam for an unmatched propulsion feel.',
      price: 180,
      costPerItem: 64.5,
      rating: 4.9,
      reviewCount: 312,
      badge: 'NEW',
      image: '/images/prod-vapor-x.jpg',
      gallery: [
        '/images/prod-vapor-x.jpg',
        '/images/hero-apex-pro.jpg',
        '/images/innovation-carbon.jpg',
        '/images/cat-running.jpg',
      ],
      colors: ['#F04E2A', '#111111', '#E5E7EB'],
      colorNames: ['red', 'black', 'white'],
      sizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
      widths: ['Standard (D)', 'Wide (2E)'],
      material: 'Knit Mesh',
      featured: true,
      stockBySize: {
        'US 7': 14,
        'US 8': 28,
        'US 8.5': 42,
        'US 9': 64,
        'US 9.5': 12,
        'US 10': 0,
        'US 10.5': 19,
        'US 11': 25,
        'US 12': 11,
      } as Record<string, number>,
    },
    {
      slug: 'aeroapex-pro-v1',
      sku: 'STR-APX-V1',
      name: 'AeroApex Pro V1',
      brandLabel: 'STRIDE LAB',
      brand: 'Stride Lab',
      subtitle: 'Ultralight Endurance Runner',
      category: 'Running',
      description:
        'Featherlight supercritical foam engineered for tempo blocks and marathon personal bests.',
      price: 210,
      costPerItem: 78,
      rating: 4.8,
      reviewCount: 184,
      badge: 'NEW',
      image: '/images/prod-kinetic.jpg',
      gallery: [
        '/images/prod-kinetic.jpg',
        '/images/hero-apex-pro.jpg',
        '/images/innovation-carbon.jpg',
        '/images/cat-running.jpg',
      ],
      colors: ['#111111', '#B91C0C', '#E4E4E7'],
      colorNames: ['black', 'red', 'silver'],
      sizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
      widths: ['Standard (D)', 'Wide (2E)'],
      material: 'Knit Mesh',
      featured: true,
      stockBySize: {
        'US 7': 20,
        'US 8': 31,
        'US 8.5': 26,
        'US 9': 15,
        'US 9.5': 4,
        'US 10': 0,
        'US 10.5': 18,
        'US 11': 14,
        'US 12': 10,
      } as Record<string, number>,
    },
    {
      slug: 'stride-terra-trail',
      sku: 'STR-TB-GTX-09',
      name: 'STRIDE Terra Trail',
      brandLabel: 'STRIDE LAB',
      brand: 'Stride Lab',
      subtitle: 'All-Terrain Waterproof GTX',
      category: 'Trail',
      description:
        'Built for wet volcanic rock and alpine ridgelines with waterproof storm membranes and 5mm multi-directional lugs.',
      price: 210,
      costPerItem: 82,
      rating: 4.8,
      reviewCount: 142,
      badge: 'HOT',
      image: '/images/prod-terra-trail.jpg',
      gallery: [
        '/images/prod-terra-trail.jpg',
        '/images/cat-boots.jpg',
        '/images/innovation-carbon.jpg',
        '/images/cat-running.jpg',
      ],
      colors: ['#57534E', '#B91C0C'],
      colorNames: ['slate', 'red'],
      sizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
      widths: ['Standard (D)', 'Wide (2E)', 'Extra Wide (4E)'],
      material: 'Leather',
      featured: true,
      stockBySize: {
        'US 7': 18,
        'US 8': 22,
        'US 8.5': 16,
        'US 9': 9,
        'US 9.5': 0,
        'US 10': 6,
        'US 10.5': 24,
        'US 11': 19,
        'US 12': 8,
      } as Record<string, number>,
    },
    {
      slug: 'stride-kinetic',
      sku: 'STR-KIN-PRM',
      name: 'STRIDE Kinetic',
      brandLabel: 'STRIDE LAB',
      brand: 'Stride Lab',
      subtitle: 'Urban Utility Streetwear',
      category: 'Lifestyle',
      description:
        'Architectural minimalism fused with all-day marathon midsole technology for effortless city transitions.',
      price: 160,
      costPerItem: 54,
      rating: 4.9,
      reviewCount: 229,
      badge: 'NEW',
      image: '/images/prod-kinetic.jpg',
      gallery: [
        '/images/prod-kinetic.jpg',
        '/images/cat-lifestyle.jpg',
        '/images/hero-apex-pro.jpg',
        '/images/cat-running.jpg',
      ],
      colors: ['#111111', '#52525B'],
      colorNames: ['black', 'slate'],
      sizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
      widths: ['Standard (D)', 'Wide (2E)'],
      material: 'Knit Mesh',
      featured: true,
      stockBySize: {
        'US 7': 15,
        'US 8': 24,
        'US 8.5': 19,
        'US 9': 32,
        'US 9.5': 28,
        'US 10': 22,
        'US 10.5': 17,
        'US 11': 6,
        'US 12': 12,
      } as Record<string, number>,
    },
    {
      slug: 'stride-apex-court',
      sku: 'STR-CRT-LW',
      name: 'STRIDE Apex Court',
      brandLabel: 'STRIDE LAB',
      brand: 'Stride Lab',
      subtitle: 'Pro Court Basketball',
      category: 'Basketball',
      description:
        'Explosive lateral lockdown meets dual-density responsive foam for split-second cuts and fourth-quarter stamina.',
      price: 195,
      costPerItem: 71,
      rating: 4.9,
      reviewCount: 164,
      badge: 'LOW STOCK',
      image: '/images/prod-apex-court.jpg',
      gallery: [
        '/images/prod-apex-court.jpg',
        '/images/cat-basketball.jpg',
        '/images/innovation-carbon.jpg',
        '/images/cat-lifestyle.jpg',
      ],
      colors: ['#B91C0C', '#111111'],
      colorNames: ['red', 'black'],
      sizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
      widths: ['Standard (D)', 'Extra Wide (4E)'],
      material: 'Knit Mesh',
      featured: true,
      stockBySize: {
        'US 7': 25,
        'US 8': 29,
        'US 8.5': 0,
        'US 9': 36,
        'US 9.5': 41,
        'US 10': 33,
        'US 10.5': 21,
        'US 11': 18,
        'US 12': 14,
      } as Record<string, number>,
    },
    {
      slug: 'stratastride-4',
      sku: 'ADI-SS-004',
      name: 'StrataStride 4',
      brandLabel: 'ADIDAS PERFORMANCE',
      brand: 'Adidas',
      subtitle: 'Daily Distance Trainer',
      category: 'Running',
      description:
        'Balanced daily trainer with dual-density midsole cushioning and breathable engineered mesh upper.',
      price: 165,
      costPerItem: 58,
      rating: 4.7,
      reviewCount: 98,
      badge: null,
      image: '/images/hero-apex-pro.jpg',
      gallery: [
        '/images/hero-apex-pro.jpg',
        '/images/prod-vapor-x.jpg',
        '/images/cat-running.jpg',
        '/images/innovation-carbon.jpg',
      ],
      colors: ['#111111', '#E4E4E7'],
      colorNames: ['black', 'white', 'silver'],
      sizes: [7, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13],
      widths: ['Standard (D)', 'Wide (2E)', 'Extra Wide (4E)'],
      material: 'Knit Mesh',
      featured: false,
      stockBySize: {
        'US 7': 16,
        'US 8': 24,
        'US 8.5': 20,
        'US 9': 30,
        'US 9.5': 26,
        'US 10': 19,
        'US 10.5': 15,
        'US 11': 14,
        'US 12': 9,
      } as Record<string, number>,
    },
    {
      slug: 'zoomknit-elite',
      sku: 'NKE-ZK-002',
      name: 'ZoomKnit Elite',
      brandLabel: 'NIKE RUNNING',
      brand: 'Nike',
      subtitle: 'Responsive Marathon Shoe',
      category: 'Running',
      description:
        'Sock-like precision knit paired with responsive forefoot propulsion units for race day speed.',
      price: 195,
      costPerItem: 74,
      rating: 4.9,
      reviewCount: 210,
      badge: 'LOW STOCK',
      image: '/images/cat-lifestyle.jpg',
      gallery: [
        '/images/cat-lifestyle.jpg',
        '/images/hero-apex-pro.jpg',
        '/images/cat-running.jpg',
        '/images/innovation-carbon.jpg',
      ],
      colors: ['#E4E4E7', '#52525B'],
      colorNames: ['white', 'silver', 'slate'],
      sizes: [7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5],
      widths: ['Standard (D)', 'Wide (2E)'],
      material: 'Knit Mesh',
      featured: false,
      stockBySize: {
        'US 7': 10,
        'US 8': 18,
        'US 8.5': 12,
        'US 9': 22,
        'US 9.5': 16,
        'US 10': 8,
        'US 10.5': 14,
        'US 11': 11,
        'US 12': 7,
      } as Record<string, number>,
    },
    {
      slug: 'fuelcell-carbon-x',
      sku: 'NB-FC-004',
      name: 'FuelCell Carbon X',
      brandLabel: 'NEW BALANCE',
      brand: 'New Balance',
      subtitle: 'Speed Propulsion Runner',
      category: 'Running',
      description:
        'High-rebound FuelCell foam paired with an aggressive carbon fiber rocker plate.',
      price: 220,
      costPerItem: 84,
      rating: 4.9,
      reviewCount: 176,
      badge: 'NEW',
      image: '/images/prod-vapor-x.jpg',
      gallery: [
        '/images/prod-vapor-x.jpg',
        '/images/hero-apex-pro.jpg',
        '/images/innovation-carbon.jpg',
        '/images/cat-running.jpg',
      ],
      colors: ['#E4E4E7', '#B91C0C'],
      colorNames: ['white', 'silver', 'red'],
      sizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12],
      widths: ['Standard (D)'],
      material: 'Knit Mesh',
      featured: false,
      stockBySize: {
        'US 7': 12,
        'US 8': 20,
        'US 8.5': 25,
        'US 9': 28,
        'US 9.5': 21,
        'US 10': 18,
        'US 10.5': 14,
        'US 11': 12,
        'US 12': 9,
      } as Record<string, number>,
    },
  ];

  for (const prod of seedProducts) {
    const created = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: {
        slug: prod.slug,
        sku: prod.sku,
        name: prod.name,
        brandLabel: prod.brandLabel,
        brand: prod.brand,
        subtitle: prod.subtitle,
        category: prod.category,
        description: prod.description,
        price: prod.price,
        costPerItem: prod.costPerItem,
        rating: prod.rating,
        reviewCount: prod.reviewCount,
        badge: prod.badge,
        image: prod.image,
        galleryJson: JSON.stringify(prod.gallery),
        colorsJson: JSON.stringify(prod.colors),
        colorNamesJson: JSON.stringify(prod.colorNames),
        sizesJson: JSON.stringify(prod.sizes),
        widthsJson: JSON.stringify(prod.widths),
        material: prod.material,
        featured: prod.featured,
      },
    });

    const existingVariants = await prisma.productVariant.count({
      where: { productId: created.id },
    });
    if (existingVariants === 0) {
      await prisma.productVariant.createMany({
        data: MATRIX_SIZES.map((size) => {
          const code = size.replace('US ', '').replace('.', '').padStart(3, '0');
          return {
            productId: created.id,
            sku: `${prod.sku}-${code}`,
            colorId: 'primary',
            colorName: 'Solar Coral',
            colorHex: prod.colors[0] ?? '#F04E2A',
            size,
            price: prod.price,
            stock: prod.stockBySize[size] ?? 20,
            alertThreshold: 5,
            active: (prod.stockBySize[size] ?? 20) > 0,
          };
        }),
      });
    }
  }

  // 4. Seed Orders
  const seedOrders = [
    {
      orderNumber: '#SH-90412',
      userId: member.id,
      customerName: 'Marcus Vance',
      customerEmail: 'marcus.v@example.com',
      customerPhone: '+1 (555) 382-9910',
      shippingAddress: '742 Evergreen Terrace, Suite 4B',
      shippingCity: 'Springfield, OR 97477',
      shippingMethod: 'Express Next-Day',
      paymentMethod: 'Visa •••• 4092',
      subtotal: 420,
      discount: 0,
      shippingCost: 0,
      tax: 0,
      total: 420,
      status: 'Ready to Pack',
      carrier: 'DHL Express Worldwide',
      trackingNumber: 'TRK-88492011',
      timelineJson: JSON.stringify([
        {
          id: 'tl-1',
          title: 'Stock Reserved',
          time: '10:14 AM',
          description:
            'Inventory allocated across 2 fulfillment zones automatically.',
        },
        {
          id: 'tl-2',
          title: 'Payment Captured',
          time: '10:14 AM',
          description: 'Auth successful via Visa ending in 4092 (Rs. 126,000 LKR).',
        },
        {
          id: 'tl-3',
          title: 'Order Placed',
          time: '10:13 AM',
          description: 'Checkout completed from storefront.',
          solid: true,
        },
      ]),
      items: [
        {
          productName: 'AeroStride Velocity X',
          brandLabel: 'STRIDE LAB',
          size: 'US 9.5',
          color: 'Solar Coral',
          qty: 1,
          price: 210,
          image: '/images/cat-running.jpg',
          bin: 'Bin: Aisle 4 • Shelf B2',
          scanned: true,
        },
        {
          productName: 'STRIDE Terra Trail',
          brandLabel: 'STRIDE LAB',
          size: 'US 10.0',
          color: 'Solar Coral',
          qty: 1,
          price: 210,
          image: '/images/prod-vapor-x.jpg',
          bin: 'Bin: Aisle 2 • Shelf A8',
          scanned: true,
        },
      ],
    },
    {
      orderNumber: '#SH-90411',
      userId: member.id,
      customerName: 'Nimal Perera',
      customerEmail: 'nimal.p@example.com',
      customerPhone: '+94 77 555 2190',
      shippingAddress: '452 Broome Street, 3rd Floor',
      shippingCity: 'New York, NY 10013',
      shippingMethod: 'Standard Archive',
      paymentMethod: 'Visa •••• 8892',
      subtotal: 180,
      discount: 0,
      shippingCost: 0,
      tax: 0,
      total: 180,
      status: 'In Transit',
      carrier: 'DHL Express Worldwide',
      trackingNumber: 'DHL-9928104',
      timelineJson: JSON.stringify([
        {
          id: 'tl-1',
          title: 'In Transit — Secaucus Hub',
          time: 'Yesterday',
          description: 'Package departed regional distribution facility.',
          solid: true,
        },
      ]),
      items: [
        {
          productName: 'AeroStride Velocity X',
          brandLabel: 'STRIDE LAB',
          size: 'US 9.5',
          color: 'Volt Black',
          qty: 1,
          price: 180,
          image: '/images/prod-vapor-x.jpg',
          bin: 'Bin: Aisle 1 • Shelf C4',
          scanned: true,
        },
      ],
    },
    {
      orderNumber: '#SH-90410',
      userId: member.id,
      customerName: 'Elena Rostova',
      customerEmail: 'elena.r@example.com',
      customerPhone: '+49 30 555 1122',
      shippingAddress: '18 Torstrasse',
      shippingCity: 'Berlin, DE 10119',
      shippingMethod: 'Standard Archive',
      paymentMethod: 'Apple Pay',
      subtotal: 195,
      discount: 0,
      shippingCost: 0,
      tax: 0,
      total: 195,
      status: 'Delivered',
      carrier: 'DHL Express Worldwide',
      trackingNumber: 'DHL-8810342',
      timelineJson: JSON.stringify([
        {
          id: 'tl-1',
          title: 'Delivered',
          time: 'Oct 18',
          description: 'Signed by recipient at front desk.',
          solid: true,
        },
      ]),
      items: [
        {
          productName: 'STRIDE Apex Court',
          brandLabel: 'STRIDE LAB',
          size: 'US 9',
          color: 'Crimson Pulse',
          qty: 1,
          price: 195,
          image: '/images/prod-apex-court.jpg',
          bin: 'Bin: Aisle 3 • Shelf A1',
          scanned: true,
        },
      ],
    },
  ];

  for (const ord of seedOrders) {
    const exists = await prisma.order.findUnique({
      where: { orderNumber: ord.orderNumber },
    });
    if (!exists) {
      await prisma.order.create({
        data: {
          orderNumber: ord.orderNumber,
          userId: ord.userId,
          customerName: ord.customerName,
          customerEmail: ord.customerEmail,
          customerPhone: ord.customerPhone,
          shippingAddress: ord.shippingAddress,
          shippingCity: ord.shippingCity,
          shippingMethod: ord.shippingMethod,
          paymentMethod: ord.paymentMethod,
          subtotal: ord.subtotal,
          discount: ord.discount,
          shippingCost: ord.shippingCost,
          tax: ord.tax,
          total: ord.total,
          status: ord.status,
          carrier: ord.carrier,
          trackingNumber: ord.trackingNumber,
          timelineJson: ord.timelineJson,
          items: { create: ord.items },
        },
      });
    }
  }

  // 5. Seed RMA Returns/Exchanges
  const seedReturns = [
    {
      rmaNumber: '#RMA-402',
      orderNumber: '#SH-8942',
      customerName: 'Nimal Perera',
      location: 'Colombo, LK',
      itemName: 'AeroStride Velocity X',
      originalSize: 'US 9.5',
      type: 'exchange',
      targetLabel: 'US 10 →',
      reason: 'Too Small / Tight',
      stockStatus: '14 in stock (Res.)',
      stockTone: 'green',
      actionLabel: 'Approve & Ship',
      actionStyle: 'primary',
    },
    {
      rmaNumber: '#RMA-401',
      orderNumber: '#SH-8910',
      customerName: 'Sarah Jenkins',
      location: 'Austin, TX',
      itemName: 'Court Classic Low',
      originalSize: 'US 7',
      type: 'refund',
      targetLabel: 'REFUND (Rs. 36,000)',
      reason: 'Changed Mind',
      stockStatus: 'Inspected — Restockable',
      stockTone: 'blue',
      actionLabel: 'Issue Refund',
      actionStyle: 'outline',
    },
    {
      rmaNumber: '#RMA-400',
      orderNumber: '#SH-8905',
      customerName: 'Marcus Vance',
      location: 'Brooklyn, NY',
      itemName: 'Kinetics Runner Prime',
      originalSize: 'US 11',
      type: 'exchange',
      targetLabel: 'US 11.5 →',
      reason: 'Too Small / Tight',
      stockStatus: '6 in stock (Res.)',
      stockTone: 'green',
      actionLabel: 'Approve & Ship',
      actionStyle: 'primary',
    },
    {
      rmaNumber: '#RMA-399',
      orderNumber: '#SH-8890',
      customerName: 'Elena Rostova',
      location: 'Berlin, DE',
      itemName: 'AeroStride Velocity X',
      originalSize: 'US 8.5',
      type: 'refund',
      targetLabel: 'REFUND (Rs. 54,000)',
      reason: 'Defective Item',
      stockStatus: 'Quarantined',
      stockTone: 'amber',
      actionLabel: 'Process Claim',
      actionStyle: 'primary',
    },
  ];

  for (const rma of seedReturns) {
    await prisma.returnRequest.upsert({
      where: { rmaNumber: rma.rmaNumber },
      update: {},
      create: rma,
    });
  }

  // 6. Seed Promo Codes
  const seedPromos = [
    {
      code: 'STRIDE10',
      rule: '10% Off Member Order',
      discountType: 'percent',
      discountValue: 10,
      appliesTo: 'All Footwear',
      redemptions: 128,
      maxRedemptions: 500,
      expiryDate: 'Dec 31, 2026',
      active: true,
    },
    {
      code: 'RUN20',
      rule: '20% Off Running Shoes',
      discountType: 'percent',
      discountValue: 20,
      appliesTo: "Men's Running",
      redemptions: 214,
      maxRedemptions: 500,
      expiryDate: 'Oct 31, 2026',
      active: true,
    },
    {
      code: 'PAIR2SAVE',
      rule: 'Buy 2 Pairs, Get Rs. 9,000 Off',
      discountType: 'fixed',
      discountValue: 30,
      appliesTo: 'All Footwear',
      redemptions: 89,
      maxRedemptions: 500,
      expiryDate: 'Nov 15, 2026',
      active: true,
    },
    {
      code: 'FIRSTSTEP15',
      rule: 'Rs. 4,500 Off First Order',
      discountType: 'fixed',
      discountValue: 15,
      appliesTo: 'New Customers',
      redemptions: 412,
      maxRedemptions: 500,
      expiryDate: 'Dec 31, 2026',
      active: true,
    },
  ];

  for (const promo of seedPromos) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: {},
      create: promo,
    });
  }

  console.log('STRIDE database seeded successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
