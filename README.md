# Ledgerly

**Finance analytics for growing teams** — accounts, a filterable transaction ledger, budgets, and spending insights computed live from the data.

This is the standalone full-stack app behind the [in-browser demo](https://portfoliowassim.vercel.app/demo/ledgerly) on my [portfolio](https://portfoliowassim.vercel.app). The portfolio demo simulates the backend client-side for instant, zero-setup interaction; this repo is the real thing — a Node/Express API over PostgreSQL, with JWT authentication.

## Features

- 🔐 JWT authentication (bcrypt-hashed passwords)
- 💳 Multi-account balances (checking, savings, credit)
- 🔎 Transaction search, category filter, sort, pagination — all server-side
- 📊 AI-style spending insights computed by real aggregation queries, not hardcoded copy
- 🎯 Category budgets
- ~60 days of deterministic seed transactions (seed = 7)

## Architecture

```
React + Vite ──/api──► Express (JWT auth) ──► Prisma ──► PostgreSQL
        Insights endpoint aggregates the transaction table on request
```

## API

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Exchange email + password for a JWT |
| `GET` | `/api/accounts` | List accounts and balances |
| `GET` | `/api/transactions?q=&category=&sort=&dir=&page=` | Search/filter/sort/paginate transactions |
| `GET` | `/api/budgets` | List category budgets |
| `PATCH` | `/api/budgets/:category` | Update a budget limit |
| `GET` | `/api/insights` | Computed month-over-month spending insights |

All routes except `/api/auth/login` require `Authorization: Bearer <token>`.

## Run it

```bash
docker compose up --build
```

- App: http://localhost:5173
- API: http://localhost:4300/api/health

Demo login: `demo@ledgerly.app` / `demo1234` (seeded automatically).

### Without Docker

```bash
# API
cd api && cp ../.env.example .env && npm install && npm run db:push && npm run seed && npm run dev

# Web (separate terminal)
cd web && npm install && npm run dev
```

## Tech stack

React · Vite · Express · Prisma · PostgreSQL · JWT · Docker

## License

MIT — see [LICENSE](./LICENSE).
