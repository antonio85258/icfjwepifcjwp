import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

export async function authRequired(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Необходима авторизация' });

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const { rows } = await query('SELECT id, name, email, role, created_at FROM users WHERE id=$1', [payload.id]);
    if (!rows[0]) return res.status(401).json({ message: 'Пользователь не найден' });
    req.user = rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Неверный или истёкший токен' });
  }
}

export function adminRequired(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Доступ только для администратора' });
  next();
}
