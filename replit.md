# BarberBook

A white-label booking management platform for barbershops and local services. Sell to local businesses and customise per client (logo, services, branding).

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/barber-booking run dev` — run the frontend (port 18406)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, wouter, TanStack Query, Tailwind CSS, shadcn/ui, Recharts, Framer Motion
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Payments: Stripe (stripe npm package + @stripe/react-stripe-js on frontend)
- Email: nodemailer (dev: Ethereal test account, prod: SMTP via env vars)
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/` — DB tables: services, barbers, schedules, schedule_exceptions, bookings, booking_services
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/lib/email.ts` — Email helpers (confirmation + marketing)
- `artifacts/barber-booking/src/` — React frontend

## Architecture decisions

- OpenAPI-first: all API types generated via Orval, never hand-written
- Buffer gaps (10 min) between bookings enforced server-side in availability route
- Double-booking prevention: overlapping check in POST /bookings using DB query
- Schedule exception system: per-day overrides for custom hours or day-off
- Email uses Ethereal in dev (preview URL logged) and real SMTP in prod

## Product

- **Customer side**: Landing page, multi-step booking wizard (services → barber → time → details + payment → confirmation), guest checkout with phone number, Stripe or pay-in-shop
- **Barber side**: Dashboard overview, calendar view, schedule manager, analytics, service catalog, marketing re-engagement tool
- **Smart logic**: Real-time availability, duration intelligence with buffer gaps, double-booking prevention, multi-service booking

## User preferences

- White-label: customise shop name, logo, services, barber profiles
- Designed to be sold to local businesses and edited per client

## Gotchas

- `@import url(...)` in CSS must come BEFORE `@import "tailwindcss"` or PostCSS warns
- When adding endpoints with BOTH path params AND query params, avoid the `getXxx` operationId prefix — it causes TS2308 collisions in api-zod. Either rename the operationId or remove query params.
- Availability route imports from `@workspace/db` twice (duplicate import) — one should be removed when refactoring
- Stripe webhook needs raw body: `express.raw()` is mounted before `express.json()` in app.ts

## Required Environment Variables (for production)

- `DATABASE_URL` — Postgres connection string
- `STRIPE_SECRET_KEY` — Stripe secret key
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook signing secret
- `VITE_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key (frontend)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Email sending (optional; uses Ethereal in dev)
- `FROM_EMAIL` — Sender email address
- `SHOP_NAME` — Business name shown in emails
- `BOOKING_URL` — Full URL to the booking page (used in marketing emails)

## Netlify Deployment

Frontend builds as a static site (`artifacts/barber-booking/dist/public`).
API server should be deployed separately (Railway, Render, Fly.io) or as Netlify Functions.
Set `VITE_API_URL` if the API is on a different domain.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
