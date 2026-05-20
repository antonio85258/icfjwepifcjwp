import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired);

async function getCart(userId) {
  const { rows } = await query(
    `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.brand, p.price, p.image_url, p.stock,
            (ci.quantity * p.price)::numeric(10,2) AS line_total
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id=$1
     ORDER BY ci.id DESC`,
    [userId]
  );
  const total = rows.reduce((sum, item) => sum + Number(item.line_total), 0);
  return { items: rows, total };
}

router.get('/', async (req, res, next) => {
  try { res.json(await getCart(req.user.id)); } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const schema = z.object({ product_id: z.coerce.number().int().positive(), quantity: z.coerce.number().int().positive().default(1) });
    const data = schema.parse(req.body);
    const product = await query('SELECT stock FROM products WHERE id=$1', [data.product_id]);
    if (!product.rows[0]) return res.status(404).json({ message: 'Товар не найден' });
    if (product.rows[0].stock <= 0) return res.status(400).json({ message: 'Товара нет в наличии' });
    await query(
      `INSERT INTO cart_items(user_id, product_id, quantity)
       VALUES($1,$2,$3)
       ON CONFLICT(user_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [req.user.id, data.product_id, data.quantity]
    );
    res.status(201).json(await getCart(req.user.id));
  } catch (error) { next(error); }
});

router.patch('/:productId', async (req, res, next) => {
  try {
    const schema = z.object({ quantity: z.coerce.number().int().positive() });
    const { quantity } = schema.parse(req.body);
    await query('UPDATE cart_items SET quantity=$1 WHERE user_id=$2 AND product_id=$3', [quantity, req.user.id, req.params.productId]);
    res.json(await getCart(req.user.id));
  } catch (error) { next(error); }
});

router.delete('/:productId', async (req, res, next) => {
  try {
    await query('DELETE FROM cart_items WHERE user_id=$1 AND product_id=$2', [req.user.id, req.params.productId]);
    res.json(await getCart(req.user.id));
  } catch (error) { next(error); }
});

router.delete('/', async (req, res, next) => {
  try {
    await query('DELETE FROM cart_items WHERE user_id=$1', [req.user.id]);
    res.json({ items: [], total: 0 });
  } catch (error) { next(error); }
});

export default router;
