import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { prisma } from './lib/prisma.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import returnRoutes from './routes/returns.js';
import addressRoutes from './routes/addresses.js';
import promoRoutes from './routes/promos.js';
import adminRoutes from './routes/admin.js';
import engagementRoutes from './routes/engagement.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
    ],
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    const productCount = await prisma.product.count();
    res.json({
      status: 'ok',
      service: 'STRIDE API',
      database: 'SQLite (Prisma)',
      products: productCount,
    });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(500).json({ status: 'error', message: 'Database unreachable' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/returns', returnRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/promos', promoRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', engagementRoutes);

app.listen(PORT, () => {
  console.log(`STRIDE Backend API running on http://localhost:${PORT}`);
});
