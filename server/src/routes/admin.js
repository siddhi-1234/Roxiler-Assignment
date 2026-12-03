import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware.js';
import { adminUserSchema, storeSchema } from '../schemas.js';
import { orderBy, like, publicUser } from '../utils.js';

const r = Router();
r.use(authenticate, authorize('ADMIN'));

r.get('/dashboard', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT (SELECT COUNT(*) FROM users)::int AS users,
            (SELECT COUNT(*) FROM stores)::int AS stores,
            (SELECT COUNT(*) FROM ratings)::int AS ratings`);
  res.json(rows[0]);
});

r.post('/users', async (req, res) => {
  const d = adminUserSchema.parse(req.body);
  const { rows } = await pool.query(
    `INSERT INTO users (name,email,password_hash,address,role) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [d.name, d.email, await bcrypt.hash(d.password, 10), d.address, d.role]);
  res.status(201).json(publicUser(rows[0]));
});

const USER_SORT = { name: 'name', email: 'email', address: 'address', role: 'role' };
r.get('/users', async (req, res) => {
  const { name, email, address, role = '', sortBy, order } = req.query;
  const { rows } = await pool.query(
    `SELECT id,name,email,address,role FROM users
     WHERE name ILIKE $1 AND email ILIKE $2 AND address ILIKE $3 AND ($4::text = '' OR role = $4::text)
     ORDER BY ${orderBy(USER_SORT, sortBy, order, 'name')}`,
    [like(name), like(email), like(address), role]);
  res.json(rows);
});

r.get('/users/:id', async (req, res) => {
  const { rows } = await pool.query('SELECT id,name,email,address,role FROM users WHERE id=$1', [req.params.id]);
  const u = rows[0];
  if (!u) return res.status(404).json({ message: 'User not found' });
  if (u.role === 'OWNER') {
    const s = await pool.query(
      `SELECT COALESCE(ROUND(AVG(r.rating),1),0)::float AS rating
       FROM stores s LEFT JOIN ratings r ON r.store_id = s.id WHERE s.owner_id=$1`, [u.id]);
    u.rating = s.rows[0].rating;
  }
  res.json(u);
});

r.post('/stores', async (req, res) => {
  const d = storeSchema.parse(req.body);
  if (d.ownerId) {
    const o = await pool.query(`SELECT 1 FROM users WHERE id=$1 AND role='OWNER'`, [d.ownerId]);
    if (!o.rowCount) return res.status(400).json({ message: 'Owner must be an existing Store Owner user' });
  }
  const { rows } = await pool.query(
    `INSERT INTO stores (name,email,address,owner_id) VALUES ($1,$2,$3,$4) RETURNING *`,
    [d.name, d.email, d.address, d.ownerId || null]);
  res.status(201).json(rows[0]);
});

const STORE_SORT = { name: 's.name', email: 's.email', address: 's.address', rating: 'rating' };
r.get('/stores', async (req, res) => {
  const { name, email, address, sortBy, order } = req.query;
  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, COALESCE(ROUND(AVG(r.rating),1),0)::float AS rating
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.name ILIKE $1 AND s.email ILIKE $2 AND s.address ILIKE $3
     GROUP BY s.id ORDER BY ${orderBy(STORE_SORT, sortBy, order, 'name')}`,
    [like(name), like(email), like(address)]);
  res.json(rows);
});

export default r;
