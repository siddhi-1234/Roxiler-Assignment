# Store Rating Platform

Stack: **Express 5 + PostgreSQL** (backend), **React + Vite** (frontend). Single login, 3 roles (System Administrator, Normal User, Store Owner).

## Setup
1. Create a PostgreSQL database: `createdb store_rating`
2. Backend:
   ```
   cd server
   cp .env.example .env     # edit DATABASE_URL and JWT_SECRET
   npm install
   npm run seed             # creates tables + default admin
   npm run dev              # http://localhost:5000
   ```
3. Frontend:
   ```
   cd client
   cp .env.example .env
   npm install
   npm run dev              # http://localhost:5173
   ```
Default admin: `admin@example.com` / `Admin@12345`

## Notes
- Passwords hashed with bcrypt; JWT auth; role-based route guards on both API and UI.
- Validation (Name 20-60, Address max 400, Password 8-16 with uppercase + special, Email) enforced on client and server (zod).
- All SQL is parameterised; sort columns are whitelisted.
- One rating per user per store (unique constraint); rating can be modified.
- Tables support ascending/descending sort (click a header) and filters.

## Roles
- **Admin**: dashboard counts, add users/stores, filterable & sortable user/store lists, user details (owner rating shown).
- **Normal user**: sign up, search stores by name/address, submit/modify 1-5 rating, change password.
- **Store owner** (created by admin, assigned to a store when adding it): see raters and average rating, change password.
