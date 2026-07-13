# Scratch Card Studio (Million Lotto)

A scratch card management web app for bulk-generating lottery cards, tracking inventory, managing print batches, and reviewing claims — with QR code verification.

## Stack

- **Runtime**: Bun 1.3
- **Framework**: React 19 + TanStack Router (file-based routing) + TanStack Start (SSR)
- **Styling**: Tailwind CSS v4 + shadcn/ui (Radix primitives)
- **Database**: Supabase (Postgres) — connection details in `.env`
- **Build tool**: Vite 8 via `@lovable.dev/vite-tanstack-config`

## Running the app

```bash
bun run dev   # starts dev server on port 5000
```

The **Start application** workflow runs `bun run dev` and serves on port 5000.

## Project structure

```
src/
  routes/         # File-based TanStack Router pages
    _app.index.tsx      — Dashboard
    _app.generate.tsx   — Generate card batches
    _app.inventory.tsx  — Card inventory
    _app.print.tsx      — Print management
    _app.claims.tsx     — Claims review
    claim.$serial.tsx   — Public claim page (by serial)
  components/
    scratch-card.tsx    — Scratch card UI component
    app-sidebar.tsx     — Navigation sidebar
    ui/                 — shadcn/ui primitives
  lib/
    cards.ts            — Core card generation & Supabase queries
  integrations/
    supabase/           — Supabase client setup
supabase/
  migrations/     — Database schema migrations
```

## Environment

Supabase credentials are in `.env` (already configured). The `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` env vars are used by the client.

## Vite config note

`vite.config.ts` forces `port: 5000` and `host: 0.0.0.0` for Replit compatibility (the `@lovable.dev` preset includes sandbox detection that would otherwise scan ports). The `.cache` directory is excluded from Vite's file watcher to avoid EMFILE errors.

## User preferences
