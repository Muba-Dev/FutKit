# FutKit — FUTMINNA Academic Hub

FutKit is a student-first academic platform for FUTMINNA: personalized course hubs, lecture notes, solved past questions, CBT practice, and study tools.

## Stack
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **UI:** shadcn-style component patterns (Tailwind + CVA/clsx/tailwind-merge ready)
- **Backend/DB/Auth/Storage:** Supabase (PostgreSQL + Auth + Storage)
- **Math rendering:** KaTeX (`src/components/math.tsx`)
- **PWA:** Web manifest included (`src/app/manifest.ts`); service-worker/offline caching can be added with Serwist/next-pwa.

## Project structure
- `src/app/` — App Router pages (`/`, `/hub`, `/courses`, `/courses/[code]`, `/cbt/[code]`, `/tools`, `/library`, `/admin`)
- `src/components/` — shared UI (app shell, course card, math renderer)
- `src/lib/` — utilities, demo data, Supabase client helpers
- `supabase/schema.sql` — starter Postgres schema + RLS policies
- `prototype/` — original high-fidelity HTML prototype (design reference)
- `docs/futkit-design-spec.md` — product/design spec

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your Supabase project, then copy env vars:
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - (optional) `SUPABASE_SERVICE_ROLE_KEY` for server-side admin scripts

3. In Supabase SQL Editor, run:
   - `supabase/schema.sql`
   - `supabase/migrations/20261224_course_rep_review.sql`

4. In Supabase Auth, create rep/admin users and set their `public.profiles.role`
   value to `rep` or `admin`. Students default to `student`.

4. Start dev server:
   ```bash
   npm run dev
   ```

## Supabase notes
- Create a Storage bucket (e.g. `materials`) for PDFs.
- Keep RLS enabled. Starter policies allow public read of verified materials/courses and restrict writes to `rep/admin` roles.
- Store role in `public.profiles.role` (`student | rep | admin`).

## Next implementation steps
- Wire real personalization (localStorage first, then Supabase profile).
- Connect course/material queries to Supabase.
- Implement CBT engine (timer, scoring, attempt storage) using `cbt_questions`/`cbt_attempts`.
- Add Auth (Supabase) and protect `/admin`.
- Add Serwist/next-pwa service worker for offline caching of app shell + saved PDFs.
- Add shadcn/ui components via CLI as needed and replace demo UI pieces.
