# Gulit-Privet Backend

Private loan management backend with manual repayments.

## Stack
Node.js, Express, TypeScript, PostgreSQL, Drizzle ORM, Redis, PM2.

## Key Business Behavior
- No auto-generated 108-day or 30-day repayment schedule rows.
- Admins manually add repayment transactions with amount, description, date, optional image.
- Loan balances are derived from repayment transactions.

## Setup
1. Install deps
```bash
npm install
```
2. Env setup
```bash
cp .env.example .env
```
3. Generate migration
```bash
npm run db:generate
```
4. Run migration
```bash
npm run db:migrate
```
5. Seed SUPER admin
```bash
npm run seed:admin
```
6. Dev run
```bash
npm run dev
```
7. Build
```bash
npm run build
```
8. PM2 run
```bash
npm run build && pm2 start ecosystem.config.js
```

## Auth & Roles
- Roles: SUPER, MANAGER, OFFICER, VIEWER.
- JWT Bearer auth.

## Main Endpoints
- Auth: `/auth/login`, `/auth/logout`, `/auth/me`
- Borrowers: `/borrowers`
- Loans: `/loans`, `/loans/:id/summary`, `/loans/:id/repayments`
- Repayments: `/repayments`
- Reports: `/reports/*`
- Dashboard: `/dashboard/*`

## File Upload
Repayment images are saved in `src/public/transactions` and served via `/transactions/:file`.

## Redis
Used for dashboard summary cache and simple invalidation after loan/repayment creation.


## Frontend integration
See `FRONTEND_INTEGRATION.md` for endpoint-by-endpoint frontend usage documentation.
