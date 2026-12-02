import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

const router = Router();

function formatProduct(p: {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brandLabel: string;
  brand: string;
  subtitle: string;
  category: string;
  description: string;
  price: number;
  costPerItem: number;
  rating: number;
  reviewCount: number;
  badge: string | null;
  image: string;
  galleryJson: string;
  colorsJson: string;
  colorNamesJson: string;
  sizesJson: string;
  widthsJson: string;
  material: string;
  fitScale: string;
  status: string;
  featured: boolean;
  variants?: {
    id: string;
    sku: string;
    colorId: string;
    colorName: string;
    colorHex: string;
    size: string;
    price: number;
    stock: number;
    alertThreshold: number;
    active: boolean;
  }[];
}) {
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    name: p.name,
    brandLabel: p.brandLabel,
    brand: p.brand,
    subtitle: p.subtitle,
    category: p.category,
    description: p.description,
    price: p.price,
    costPerItem: p.costPerItem,
    rating: p.rating,
    reviewCount: p.reviewCount,
    badge: p.badge ?? undefined,
    image: p.image,
    gallery: JSON.parse(p.galleryJson) as string[],
    colors: JSON.parse(p.colorsJson) as string[],
    colorNames: JSON.parse(p.colorNamesJson) as string[],
    sizes: JSON.parse(p.sizesJson) as number[],
    widths: JSON.parse(p.widthsJson) as string[],
    material: p.material,
    fitScale: p.fitScale,
    status: p.status,
    featured: p.featured,
    variants: p.variants ?? [],
  };
}

router.get('/', async (req, res) => {
  try {
    const { category, search, featured } = req.query as {
      category?: string;
      search?: string;
      featured?: string;
    };

    const products = await prisma.product.findMany({
      include: { variants: true },
      orderBy: { createdAt: 'asc' },
    });

    let formatted = products.map(formatProduct);

    if (featured === 'true') {
      formatted = formatted.filter((p) => p.featured);
    }
    if (category && category.toLowerCase() !== 'all') {
      formatted = formatted.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase()
      );
    }
    if (search?.trim()) {
      const q = search.trim().toLowerCase();
      formatted = formatted.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q)
      );
    }

    res.json(formatted);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'Failed to load products.' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { variants: true },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    res.json(formatProduct(product));
  } catch (err) {
    console.error('Get product detail error:', err);
    res.status(500).json({ error: 'Failed to load product.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      price,
      costPerItem,
      fitScale,
      status,
      variants,
    } = req.body as {
      name: string;
      brand: string;
      category: string;
      price: number;
      costPerItem?: number;
      fitScale?: string;
      status?: string;
      variants?: {
        sku: string;
        colorId: string;
        colorName: string;
        colorHex: string;
        size: string;
        price: number;
        stock: number;
        alertThreshold: number;
        active: boolean;
      }[];
    };

    if (!name?.trim()) {
      res.status(400).json({ error: 'Product title is required.' });
      return;
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const existing = await prisma.product.findUnique({ where: { slug } });

    if (existing) {
      const updated = await prisma.product.update({
        where: { id: existing.id },
        data: {
          name: name.trim(),
          brand: brand || existing.brand,
          brandLabel: (brand || existing.brand).toUpperCase(),
          category: category || existing.category,
          price: Number(price) || existing.price,
          costPerItem: Number(costPerItem) || existing.costPerItem,
          fitScale: fitScale || existing.fitScale,
          status: status || existing.status,
        },
        include: { variants: true },
      });

      if (variants && variants.length > 0) {
        for (const v of variants) {
          await prisma.productVariant.upsert({
            where: { sku: v.sku },
            update: {
              price: Number(v.price) || updated.price,
              stock: Number(v.stock) || 0,
              alertThreshold: Number(v.alertThreshold) || 5,
              active: Boolean(v.active),
            },
            create: {
              productId: updated.id,
              sku: v.sku,
              colorId: v.colorId,
              colorName: v.colorName,
              colorHex: v.colorHex,
              size: v.size,
              price: Number(v.price) || updated.price,
              stock: Number(v.stock) || 0,
              alertThreshold: Number(v.alertThreshold) || 5,
              active: Boolean(v.active),
            },
          });
        }
      }

      const fresh = await prisma.product.findUnique({
        where: { id: updated.id },
        include: { variants: true },
      });
      res.json(formatProduct(fresh!));
      return;
    }

    const sku = `STR-${slug.slice(0, 6).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    const created = await prisma.product.create({
      data: {
        slug,
        sku,
        name: name.trim(),
        brand: brand || 'Stride Lab',
        brandLabel: (brand || 'STRIDE LAB').toUpperCase(),
        subtitle: category || 'Performance Footwear',
        category: category || 'Running',
        description: `Engineered ${name.trim()} crafted with supercritical cushioning and high-traction outsole geometry.`,
        price: Number(price) || 180,
        costPerItem: Number(costPerItem) || 64.5,
        image: '/images/hero-apex-pro.jpg',
        galleryJson: JSON.stringify([
          '/images/hero-apex-pro.jpg',
          '/images/prod-vapor-x.jpg',
          '/images/innovation-carbon.jpg',
          '/images/cat-running.jpg',
        ]),
        colorsJson: JSON.stringify(['#F04E2A', '#111111', '#E5E7EB']),
        colorNamesJson: JSON.stringify(['red', 'black', 'white']),
        sizesJson: JSON.stringify([8, 8.5, 9, 9.5, 10, 10.5, 11]),
        widthsJson: JSON.stringify(['Standard (D)', 'Wide (2E)']),
        fitScale: fitScale || 'true',
        status: status || 'Published',
        variants: variants?.length
          ? {
              create: variants.map((v) => ({
                sku: `${v.sku}-${Math.floor(10 + Math.random() * 90)}`,
                colorId: v.colorId,
                colorName: v.colorName,
                colorHex: v.colorHex,
                size: v.size,
                price: Number(v.price) || Number(price) || 180,
                stock: Number(v.stock) || 20,
                alertThreshold: Number(v.alertThreshold) || 5,
                active: Boolean(v.active),
              })),
            }
          : undefined,
      },
      include: { variants: true },
    });

    res.status(201).json(formatProduct(created));
  } catch (err) {
    console.error('Save product error:', err);
    res.status(500).json({ error: 'Failed to save product.' });
  }
});

export default router;
