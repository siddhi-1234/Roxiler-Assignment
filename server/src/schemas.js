import { z } from 'zod';
export const name = z.string().trim().min(20, 'Name must be at least 20 characters').max(60, 'Name must be at most 60 characters');
export const email = z.string().trim().toLowerCase().email('Invalid email address');
export const address = z.string().trim().min(1, 'Address is required').max(400, 'Address must be at most 400 characters');
export const password = z.string()
  .min(8, 'Password must be 8-16 characters').max(16, 'Password must be 8-16 characters')
  .regex(/[A-Z]/, 'Password needs at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password needs at least one special character');
export const signupSchema = z.object({ name, email, address, password });
export const adminUserSchema = signupSchema.extend({ role: z.enum(['ADMIN', 'USER', 'OWNER']) });
export const storeSchema = z.object({ name, email, address, ownerId: z.number().int().positive().nullable().optional() });
export const ratingSchema = z.object({ rating: z.number().int().min(1).max(5) });
export const passwordChangeSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });
