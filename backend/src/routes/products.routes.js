import { Router } from 'express';
import { z } from 'zod';
import { query } from '../config/db.js';
import { authRequired, adminRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { q = '', brand = '', min = 0, max = 1000000, sort = 'new' } = req.query;
    const sortSql = {
      new: 'created_at DESC',
      price_asc: 'price ASC',
      price_desc: 'price DESC',
      name: 'name ASC',
    }[sort] || 'created_at DESC';

    const { rows } = await query(
      `SELECT * FROM products
       WHERE ($1 = '' OR LOWER(name) LIKE LOWER('%' || $1 || '%') OR LOWER(brand) LIKE LOWER('%' || $1 || '%'))
         AND ($2 = '' OR brand = $2)
         AND price BETWEEN $3 AND $4
       ORDER BY ${sortSql}`,
      [q, brand, Number(min), Number(max)]
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.get('/brands', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT DISTINCT brand FROM products ORDER BY brand ASC');
    res.json(rows.map((r) => r.brand));
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM products WHERE id=$1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ message: 'Товар не найден' });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

const productSchema = z.object({
  name: z.string().min(2),
  brand: z.string().min(2),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive(),
  size_range: z.string().optional().nullable(),
  stock: z.coerce.number().int().nonnegative().default(0),
  image_url: z.string().url().optional().nullable(),
});

router.post('/', authRequired, adminRequired, async (req, res, next) => {
  try {
    const p = productSchema.parse(req.body);
    const { rows } = await query(
      `INSERT INTO products(name, brand, description, price, size_range, stock, image_url)
       VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [p.name, p.brand, p.description, p.price, p.size_range, p.stock, p.image_url]
    );
    res.status(201).json(rows[0]);
  } catch (error) { next(error); }
});

router.put('/:id', authRequired, adminRequired, async (req, res, next) => {
  try {
    const p = productSchema.parse(req.body);
    const { rows } = await query(
      `UPDATE products SET name=$1, brand=$2, description=$3, price=$4, size_range=$5, stock=$6, image_url=$7
       WHERE id=$8 RETURNING *`,
      [p.name, p.brand, p.description, p.price, p.size_range, p.stock, p.image_url, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ message: 'Товар не найден' });
    res.json(rows[0]);
  } catch (error) { next(error); }
});

router.delete('/:id', authRequired, adminRequired, async (req, res, next) => {
  try {
    await query('DELETE FROM products WHERE id=$1', [req.params.id]);
    res.status(204).send();
  } catch (error) { next(error); }
});

export default router;
