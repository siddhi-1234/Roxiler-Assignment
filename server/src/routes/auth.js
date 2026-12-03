import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { authenticate } from '../middleware.js';
import { signToken, publicUser } from '../utils.js';
import { signupSchema, passwordChangeSchema } from '../schemas.js';

const r = Router();

r.post('/signup', async (req, res) => {
  const d = signupSchema.parse(req.body);
  const hash = await bcrypt.hash(d.password, 10);
  const { rows } = await pool.query(
    `INSERT INTO users (name,email,password_hash,address,role) VALUES ($1,$2,$3,$4,'USER') RETURNING *`,
    [d.name, d.email, hash, d.address]);
  res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
});

r.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(String(req.body.password || ''), u.password_hash)))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: signToken(u), user: publicUser(u) });
});

r.get('/me', authenticate, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users WHERE id=$1', [req.user.id]);
  if (!rows[0]) return res.status(404).json({ message: 'User not found' });
  res.json(publicUser(rows[0]));
});

r.put('/password', authenticate, async (req, res) => {
  const { currentPassword, newPassword } = passwordChangeSchema.parse(req.body);
  const { rows } = await pool.query('SELECT * FROM users WHERE id=$1', [req.user.id]);
  if (!(await bcrypt.compare(currentPassword, rows[0].password_hash)))
    return res.status(400).json({ message: 'Current password is incorrect' });
  await pool.query('UPDATE users SET password_hash=$1 WHERE id=$2', [await bcrypt.hash(newPassword, 10), req.user.id]);
  res.json({ message: 'Password updated' });
});

export default r;
