import 'dotenv/config';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import { pool } from './db.js';

const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
await pool.query(schema);
const hash = await bcrypt.hash('Admin@12345', 10);
await pool.query(
  `INSERT INTO users (name,email,password_hash,address,role)
   VALUES ('System Administrator Account','admin@example.com',$1,'Head Office','ADMIN')
   ON CONFLICT (email) DO NOTHING`, [hash]);
console.log('Schema ready. Admin: admin@example.com / Admin@12345');
await pool.end();
