# BERD MARKET — Phase 1

Տեղական թվային տեղեկատու և խանութների հարթակ (սկզբնական քաղաք՝ **Բերդ**, բազմաքաղաք ճարտարապետությամբ)։

## Stack

- **Frontend:** React + TypeScript (`strict: true`) + Vite + Tailwind CSS
- **i18n:** `i18next` + `react-i18next` (`hy` լռելյայն, `ru`, `en`)
- **Backend:** Hosted Supabase (առանց Docker) — PostgreSQL + RLS + Edge Functions

## Project Structure

```text
src/
├── config/           # Centralized brand, multi-city registry, 9 category layouts
├── i18n/             # hy (default), ru, en translations & locale persistence
├── lib/              # Subscription lifecycle (Asia/Yerevan), contact links, Supabase client
├── modules/
│   ├── auth/         # Supabase Auth session provider shell
│   ├── directory/    # Public catalog, category layouts, store cards & detail pages
│   ├── store-admin/  # Store owner portal skeleton
│   └── platform-admin/ # Platform admin panel skeleton
├── shared/           # Shared UI components & AppLayout
└── types/            # Strict domain models
supabase/
├── migrations/       # PostgreSQL schema, Asia/Yerevan functions & strict RLS
└── functions/        # Edge Function skeletons (subscription-lifecycle, confirm-payment)
```

## Scripts

```bash
npm run dev
npm run typecheck
npm run build
```
