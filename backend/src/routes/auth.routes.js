import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '../config/db.js';
import { makeToken } from '../utils/token.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Имя слишком короткое'),
  email: z.string().email('Некорректный email'),
  password: z.string().min(6, 'Пароль минимум 6 символов'),
});

router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(data.password, 10);
    const { rows } = await query(
      `INSERT INTO users(name, email, password_hash)
       VALUES($1, $2, $3)
       RETURNING id, name, email, role, created_at`,
      [data.name, data.email.toLowerCase(), passwordHash]
    );
    const user = rows[0];
    res.status(201).json({ user, token: makeToken(user) });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ message: 'Email уже зарегистрирован' });
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
    const data = schema.parse(req.body);
    const { rows } = await query('SELECT * FROM users WHERE email=$1', [data.email.toLowerCase()]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: 'Неверный email или пароль' });
    const ok = await bcrypt.compare(data.password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Неверный email или пароль' });
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, created_at: user.created_at };
    res.json({ user: safeUser, token: makeToken(user) });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authRequired, (req, res) => {
  res.json({ user: req.user });
});

export default router;
