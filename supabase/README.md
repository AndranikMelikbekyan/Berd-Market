# Hosted Supabase Setup (No Docker Required)

BERD MARKET uses **hosted Supabase** (PostgreSQL + RLS + Auth + Edge Functions) without local Docker containers.

## 1. Link Hosted Project

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
```

## 2. Push Database Schema & RLS Migrations

```bash
npx supabase db push
```

## 3. Deploy Edge Functions

```bash
npx supabase functions deploy subscription-lifecycle
npx supabase functions deploy confirm-payment
```

## 4. Subscription Lifecycle Rules (`Asia/Yerevan`)

- Monthly fee: **2,000 AMD/month**
- Joining month remainder is free; first billable month starts on the **1st of the next month**
- Days **1–15** of unpaid month: `grace_period` (store page and products remain accessible)
- From day **16** of unpaid month: `restricted_name_only` (only store name is visible; `store_pages` and `catalog_items` are blocked by PostgreSQL RLS)
- From **1st of the following month**: `hidden` (store row hidden from public RLS queries without deleting data)
- Admin payment confirmation via `confirm-payment` records history in `subscription_payments` and immediately restores `active` visibility
