# BarberBook

A white-label booking management platform for barbershops and local services. Deploy one copy per client, customise the branding, and you're done.

---

## What's included

- **Customer booking flow** — service selection, barber + time picker, Stripe or pay-in-shop, confirmation email
- **Barber dashboard** — calendar, schedule manager, analytics, service catalog, re-engagement marketing
- **Smart booking logic** — real-time availability, 10-min buffer gaps, double-booking prevention, multi-service support

---

## Local setup (Windsurf / VS Code)

### Prerequisites

- [Node.js 20+](https://nodejs.org)
- [pnpm](https://pnpm.io) — install with `npm install -g pnpm`
- A PostgreSQL database — free options: [Neon](https://neon.tech) or [Supabase](https://supabase.com)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Create a `.env` file in the project root:

```env
# Required
DATABASE_URL=postgresql://user:password@host/dbname

# Stripe payments (get from dashboard.stripe.com)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Email (optional in dev — uses Ethereal test emails if not set)
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_USER=you@example.com
SMTP_PASS=yourpassword
FROM_EMAIL=hello@yourshop.com

# Shown in emails
SHOP_NAME=BarberBook
BOOKING_URL=https://yoursite.com
```

### 4. Push the database schema

```bash
pnpm --filter @workspace/db run push
```

### 5. Seed sample data (optional)

```bash
pnpm --filter @workspace/db run seed
```

### 6. Start the app

Open two terminals:

```bash
# Terminal 1 — API server (runs on port 8080)
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend (runs on port 5173)
pnpm --filter @workspace/barber-booking run dev
```

Open http://localhost:5173 in your browser.

---

## Customising for a client

All brand settings are in one file:

```
artifacts/barber-booking/src/config.ts
```

Change the shop name, tagline, currency, address, and contact details there.

For the **brand colour**, open `artifacts/barber-booking/src/index.css` and update:

```css
--primary: 43 74% 49%;  /* ← change these HSL numbers */
```

Use [hslpicker.com](https://hslpicker.com) to find the right values.

---

## Project structure

```
artifacts/
  api-server/          Express API (port 8080)
  barber-booking/      React + Vite frontend
lib/
  api-spec/            OpenAPI contract (source of truth)
  api-client-react/    Generated TanStack Query hooks
  api-zod/             Generated Zod schemas
  db/                  Drizzle ORM schema + migrations
```

## Useful commands

| Command | What it does |
|---|---|
| `pnpm run typecheck` | Full TypeScript check across all packages |
| `pnpm --filter @workspace/db run push` | Push DB schema changes |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks from OpenAPI spec |

---

## Deploying for a client

- **Frontend** — builds to a static site, deploy to Netlify or Vercel: `pnpm --filter @workspace/barber-booking run build`
- **API server** — deploy to Railway, Render, or Fly.io
- Set all environment variables on the hosting platform
- Each client gets their own deployment + their own Stripe account
