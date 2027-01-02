import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { auth, signToken } from '../middleware/auth.js';
import { AppError, badRequest } from '../utils.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at
  };
}

router.post('/register', (req, res) => {
  const { name, email, password, role = 'user' } = req.body || {};

  if (typeof name !== 'string' || !name.trim()) throw badRequest('Name is required');
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) throw badRequest('A valid email is required');
  if (typeof password !== 'string' || password.length < 6) throw badRequest('Password must be at least 6 characters');
  if (!['user', 'organizer'].includes(role)) throw badRequest('Invalid role');

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim().toLowerCase());
  if (existing) throw new AppError(409, 'An account with this email already exists');

  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name.trim(), email.trim().toLowerCase(), bcrypt.hashSync(password, 12), role);

  const user = db
    .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
    .get(Number(info.lastInsertRowid));

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw badRequest('Email and password are required');
  }

  const user = db
    .prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?')
    .get(email.trim().toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    throw new AppError(401, 'Invalid email or password');
  }

  const { password_hash, ...safeUser } = user;
  res.json({ token: signToken(safeUser), user: publicUser(safeUser) });
});

router.get('/me', auth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;