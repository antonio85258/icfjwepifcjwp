import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/products.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/orders.routes.js';

dotenv.config();
const app = express();
const port = process.env.PORT || 5000;

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'sneaker-shop-api' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

app.use((req, res) => res.status(404).json({ message: 'Маршрут не найден' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'ZodError') return res.status(400).json({ message: 'Ошибка валидации', errors: err.errors });
  res.status(err.status || 500).json({ message: err.message || 'Ошибка сервера' });
});

app.listen(port, () => console.log(`API started on http://localhost:${port}`));
