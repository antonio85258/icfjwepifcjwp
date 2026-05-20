import { Router } from 'express';
import { z } from 'zod';
import { pool, query } from '../config/db.js';
import { authRequired, adminRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired);

router.get('/', async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const sql = isAdmin
      ? `SELECT o.*, u.name AS customer_name, u.email AS customer_email FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.created_at DESC`
      : `SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC`;
    const { rows } = await query(sql, isAdmin ? [] : [req.user.id]);
    res.json(rows);
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const orderRes = await query(
      `SELECT * FROM orders WHERE id=$1 AND ($2='admin' OR user_id=$3)`,
      [req.params.id, req.user.role, req.user.id]
    );
    if (!orderRes.rows[0]) return res.status(404).json({ message: 'Заказ не найден' });
    const itemsRes = await query(
      `SELECT oi.*, p.name, p.brand, p.image_url FROM order_items oi LEFT JOIN products p ON p.id=oi.product_id WHERE oi.order_id=$1`,
      [req.params.id]
    );
    res.json({ ...orderRes.rows[0], items: itemsRes.rows });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const schema = z.object({
      address: z.string().min(5),
      phone: z.string().min(5),
      payment_method: z.enum(['card', 'cash']).default('card'),
      card_number: z.string().optional(),
    });
    const data = schema.parse(req.body);
    await client.query('BEGIN');
    const cart = await client.query(
      `SELECT ci.product_id, ci.quantity, p.price, p.stock, p.name
       FROM cart_items ci JOIN products p ON p.id=ci.product_id
       WHERE ci.user_id=$1 FOR UPDATE`,
      [req.user.id]
    );
    if (!cart.rows.length) throw Object.assign(new Error('Корзина пуста'), { status: 400 });
    for (const item of cart.rows) {
      if (item.quantity > item.stock) {
        throw Object.assign(new Error(`Недостаточно товара: ${item.name}`), { status: 400 });
      }
    }
    const total = cart.rows.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const paymentStatus = data.payment_method === 'card' ? 'paid' : 'pending';
    const order = await client.query(
      `INSERT INTO orders(user_id, total_amount, status, address, phone, payment_method, payment_status)
       VALUES($1,$2,'created',$3,$4,$5,$6) RETURNING *`,
      [req.user.id, total, data.address, data.phone, data.payment_method, paymentStatus]
    );
    for (const item of cart.rows) {
      await client.query(
        'INSERT INTO order_items(order_id, product_id, quantity, price) VALUES($1,$2,$3,$4)',
        [order.rows[0].id, item.product_id, item.quantity, item.price]
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id=$2', [item.quantity, item.product_id]);
    }
    await client.query('DELETE FROM cart_items WHERE user_id=$1', [req.user.id]);
    await client.query('COMMIT');
    res.status(201).json({ ...order.rows[0], payment_note: 'Оплата картой реализована как демо-заглушка. Для реальных платежей подключите Stripe/ЮKassa.' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});

router.patch('/:id/status', adminRequired, async (req, res, next) => {
  try {
    const schema = z.object({ status: z.enum(['created', 'processing', 'shipped', 'completed', 'cancelled']) });
    const { status } = schema.parse(req.body);
    const { rows } = await query('UPDATE orders SET status=$1 WHERE id=$2 RETURNING *', [status, req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Заказ не найден' });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

export default router;
