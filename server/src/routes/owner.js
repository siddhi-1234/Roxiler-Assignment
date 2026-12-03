import { Router } from 'express';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware.js';
import { orderBy } from '../utils.js';

const r = Router();
r.use(authenticate, authorize('OWNER'));

const SORT = { name: 'u.name', email: 'u.email', rating: 'r.rating', date: 'r.updated_at' };
r.get('/dashboard', async (req, res) => {
  const { sortBy, order } = req.query;
  const stores = await pool.query(
    `SELECT s.id, s.name, s.address, COALESCE(ROUND(AVG(r.rating),1),0)::float AS average_rating, COUNT(r.id)::int AS total_ratings
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id WHERE s.owner_id=$1 GROUP BY s.id ORDER BY s.name`, [req.user.id]);
  const raters = await pool.query(
    `SELECT r.id, s.name AS store, u.name, u.email, r.rating, r.updated_at AS date
     FROM ratings r JOIN stores s ON s.id = r.store_id JOIN users u ON u.id = r.user_id
     WHERE s.owner_id=$1 ORDER BY ${orderBy(SORT, sortBy, order, 'date')}`, [req.user.id]);
  res.json({ stores: stores.rows, raters: raters.rows });
});

export default r;
