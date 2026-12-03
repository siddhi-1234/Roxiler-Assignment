import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import auth from './routes/auth.js';
import admin from './routes/admin.js';
import stores from './routes/stores.js';
import owner from './routes/owner.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', auth);
app.use('/api/admin', admin);
app.use('/api/stores', stores);
app.use('/api/owner', owner);

app.use((err, _req, res, _next) => {
  if (err.name === 'ZodError')
    return res.status(400).json({ message: err.issues[0].message, errors: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })) });
  if (err.code === '23505') return res.status(409).json({ message: 'Email already exists' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

app.listen(process.env.PORT || 5000, () => console.log('API running on port', process.env.PORT || 5000));
