# DineDesk

DineDesk is a full-stack restaurant ordering and reservation platform built with Next.js, Prisma, PostgreSQL, and JWT authentication.

## Requirements

- Node.js 20 or newer
- PostgreSQL 16 or newer
- npm

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   copy .env.example .env
   ```

3. Edit `.env` and set:

   - `DATABASE_URL` to your PostgreSQL connection string.
   - `JWT_SECRET` to a long random value.

4. Generate Prisma Client, apply migrations, and seed demo data:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

All demo accounts use the password `Password123!`.

- Admin: `admin@dinedesk.test`
- Kitchen staff: `staff@dinedesk.test`
- Customer: `customer@dinedesk.test`

## Available commands

- `npm run dev` - start development mode
- `npm run build` - create a production build
- `npm start` - run the production build
- `npm run lint` - run ESLint
- `npm run db:generate` - generate Prisma Client
- `npm run db:migrate` - create and apply development migrations
- `npm run db:deploy` - apply existing migrations
- `npm run db:seed` - seed demo accounts, menu, tables, and settings
- `npm run db:studio` - open Prisma Studio
