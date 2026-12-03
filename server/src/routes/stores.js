import { Router } from 'express';
import { pool } from '../db.js';
import { authenticate, authorize } from '../middleware.js';
import { ratingSchema } from '../schemas.js';
import { orderBy, like } from '../utils.js';

const r = Router();
r.use(authenticate, authorize('USER'));

const SORT = { name: 's.name', address: 's.address', overall: 'overall', myRating: 'my_rating' };
r.get('/', async (req, res) => {
  const { name, address, sortBy, order } = req.query;
  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.address,
            COALESCE(ROUND(AVG(r.rating),1),0)::float AS overall,
            (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = $1) AS my_rating
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.name ILIKE $2 AND s.address ILIKE $3
     GROUP BY s.id ORDER BY ${orderBy(SORT, sortBy, order, 'name')}`,
    [req.user.id, like(name), like(address)]);
  res.json(rows.map((x) => ({ ...x, myRating: x.my_rating })));
});

// create or modify the user's rating for a store
r.put('/:id/rating', async (req, res) => {
  const { rating } = ratingSchema.parse(req.body);
  const storeId = Number(req.params.id);
  if (!Number.isInteger(storeId)) return res.status(400).json({ message: 'Invalid store id' });
  const exists = await pool.query('SELECT 1 FROM stores WHERE id=$1', [storeId]);
  if (!exists.rowCount) return res.status(404).json({ message: 'Store not found' });
  await pool.query(
    `INSERT INTO ratings (user_id, store_id, rating) VALUES ($1,$2,$3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating, updated_at = now()`,
    [req.user.id, storeId, rating]);
  res.json({ message: 'Rating saved', rating });
});

export default r;
