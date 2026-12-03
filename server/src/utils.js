import jwt from 'jsonwebtoken';
export const signToken = (u) => jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, address: u.address, role: u.role });
// whitelist sort columns to avoid SQL injection
export const orderBy = (map, key, dir, def) =>
  `${map[key] || map[def]} ${String(dir).toLowerCase() === 'desc' ? 'DESC' : 'ASC'}`;
export const like = (v = '') => `%${String(v).replace(/[%_\\]/g, '\\$&')}%`;
