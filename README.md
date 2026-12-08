# Orderly

Take the order in the chat, get paid safely, and let stock keep itself.

Orderly gives a social seller a full shop in one phone: a store page, order links for any chat, verified payments, stock that keeps itself, POS and a sales summary. Buyers need no account.

## Docs

- [Product Description](Docs/Product%20Description.md): what Orderly does and why
- [Architecture](Docs/Architecture.md): how the parts fit together
- [Build Guide](Docs/Build%20Guide.md): the V0 build order
- [Brand](Docs/Brand.md): colours, type, voice

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Motion · Supabase (Postgres, Auth, Storage) · Paystack (test mode) · Vercel

## Run it locally

```bash
pnpm install
cp .env.example .env.local   # then fill in the Supabase keys
pnpm dev
```

Open http://localhost:3000. `GET /api/health` reports whether the app can reach the database.

## Database

The schema lives in `supabase/migrations/`. Every table has row-level security: a seller sees only her own rows, the public sees only published stores and visible products, and orders, payments and payout accounts are written only by the server.

Apply it to the hosted project:

```bash
pnpm exec supabase link --project-ref <your-project-ref>
pnpm exec supabase db push
```

## Money rules

- Prices are whole kobo, never decimals.
- Totals are computed on the server.
- Payment secret keys live only on the server.
- Only the payment provider's signed notification marks an order Paid.
