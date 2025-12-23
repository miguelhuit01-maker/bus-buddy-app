# Bus Buddy — Local Backend (Express + Prisma + SQLite)

This folder contains a small local backend skeleton for development using Express and Prisma (SQLite).

## Quick start

1. cd into the server folder
2. npm install
3. copy `.env.example` to `.env` and adjust if needed
4. npx prisma generate
5. npx prisma migrate dev --name init
6. npm run seed
7. npm run dev

## Useful scripts

- `npm run dev` — start the dev server with auto-reload (ts-node-dev)
- `npm run prisma:generate` — generate Prisma client
- `npm run prisma:migrate` — run migrations (creates `dev.db`)
- `npm run prisma:studio` — open Prisma Studio
- `npm run seed` — run the seed script

## Notes

- By default the server listens on port 4000 (set `PORT` in `.env`).
- There is a demo user seeded (`demo@example.com` / password `demo`) **with ADMIN role**.
- The server exposes basic endpoints for auth, routes, and bookings.
