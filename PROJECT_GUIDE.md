## EstateFlow – Production Project Guide

Enterprise-ready baseline for an AI-powered real estate platform using **Next.js App Router**, **Supabase**, **Groq**, and **Mapbox**.

### Tech stack (strict)

- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui-style components, lucide-react, Swiper
- **Backend**: Next.js Route Handlers + Server Actions (no Express)
- **DB/Auth/Storage**: Supabase (Postgres, Auth, Storage, RLS)
- **AI**: Groq API via `fetch` (no heavy SDK)
- **Maps**: Mapbox (mapbox-gl)

---

## Setup (local)

### Prerequisites

- Node.js 20+ (you have Node 22)
- A Supabase project
- A Groq API key
- A Mapbox access token

### Install

```bash
npm install
```

### Environment variables

1. Copy `.env.example` → `.env.local`
2. Fill in keys.

The project validates env vars at runtime in `lib/env.ts`. Missing/invalid vars will throw early (intentionally).

### Run

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## Supabase setup (Auth + DB + Storage + RLS)

### 1) Create tables + policies

Run:

- `supabase/schema.sql`

This creates:

- tables: `users`, `profiles`, `properties`, `property_images`, `favorites`, `inquiries`, `bookings`
- indexes for search performance
- RLS policies (least privilege)
- a trigger to auto-create `profiles` on signup

### 2) Create storage bucket

In Supabase Storage:

- Create a bucket named **`property-images`**
- Set to **public** if you want public image URLs (current UI expects public)

If you prefer private images, switch to signed URLs in `supabase/storage.ts` and update UI accordingly.

### 3) Role management (user/agent/admin)

Roles live in `profiles.role` (`app_role` enum).

Promote a user to agent/admin:

```sql
update public.profiles set role = 'agent' where user_id = '...';
-- or 'admin'
```

The server helpers:

- `auth/server.ts` (`requireUser`, `requireRole`)
- `auth/roles.ts` (role comparisons)

---

## Groq AI setup

### API usage

- Chat streaming route: `app/api/ai/chat/route.ts`
- Listing generator route: `app/api/ai/listing/route.ts`

Groq integration is in:

- `ai/groq.ts` (fetch client)
- `ai/sse.ts` (SSE parser)

### Changing models

Set in `.env.local`:

- `GROQ_MODEL="..."`

---

## Mapbox setup

- Add `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`
- The map component: `components/maps/mapbox-map.tsx`
- Listings map view: `features/properties/components/property-map.tsx`

To enable pins, store `lat`/`lng` on `properties`.

---

## Folder structure (as implemented)

This repo intentionally keeps a **modular**, **feature-first** structure while aligning with your required directories.

- `app/`: Next.js App Router (route groups + API routes)
  - `(public)/`: marketing + public pages (`/`, `/properties`, `/ai-assistant`, `/auth/*`)
  - `(dashboard)/`: authenticated dashboard (`/dashboard/*`)
  - `api/`: route handlers (Groq endpoints, etc.)
- `components/`: shared UI + shell components
  - `ui/`: shadcn-style primitives (`Button`, `Input`, `Textarea`)
  - `shell/`: headers/nav
  - `maps/`: Mapbox map wrapper
- `features/`: domain modules (auth, properties, users, ai)
- `auth/`: auth/role helpers (server-side)
- `ai/`: Groq + SSE utilities (server-only)
- `supabase/`: Supabase clients + storage helpers + SQL schema
- `hooks/`: reusable client hooks (debounce, etc.)
- `lib/`: shared utilities + env validation

Placeholders (kept for your “exact structure” requirement):

- `api/`, `properties/`, `dashboard/`, `styles/`, `types/`

---

## Deployment (Vercel)

### Steps

1. Push this repo to GitHub
2. Import into Vercel
3. Add environment variables from `.env.example`
4. Deploy

### Supabase notes

- Ensure your Supabase project is reachable from Vercel regions
- Keep RLS enabled; never use service role keys on the client

---

## Production checklist (recommended)

- **Observability**: add request logging + error reporting (Sentry)
- **Security**: strict RLS, audit policies, bucket access strategy
- **Performance**: cache public listings, reduce payloads, add pagination
- **SEO**: unique metadata per property page, sitemap, robots
- **DX**: generate Supabase TypeScript types and wire into queries

---

## Known items you should address next

- Property CRUD UI + image uploader (agent dashboard flows)
- Favorites UI + booking requests UI
- Admin analytics (basic aggregates)

