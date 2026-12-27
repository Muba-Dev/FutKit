# FutKit — FUTMINNA Academic Hub

FutKit is an independent, installable study companion for FUTMINNA students (`100L`–`400L`): course hubs, lecture notes, solved past questions, CBT practice, offline saved materials, and a 5.00-scale GPA/CGPA calculator.

## Stack
- **Frontend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **UI:** shadcn-style component patterns, KaTeX for maths
- **Backend/DB/Auth/Storage:** Supabase (PostgreSQL + Auth + private Storage bucket)
- **PWA:** `public/manifest.webmanifest`, app icons, `public/study-worker.js` offline cache

## Project structure
- `src/app/` — App Router pages (`/`, `/hub`, `/courses`, `/courses/[code]`, `/courses/[code]/read/[id]`, `/cbt/[code]`, `/tools`, `/library`, `/admin`) and `/api/materials/[id]/view` + `/api/materials/[id]/download`
- `src/components/features/` — home, hub, courses, CBT, tools (including `gpa/`), auth, admin
- `src/config/grading.ts` — **single source of truth** for FUTMINNA 5.00 grading rules, indicative classification bands, score ranges, carryover/retake placeholder policy
- `src/lib/gpa.ts` + `src/hooks/use-gpa-calculator.ts` — GPA/CGPA/predictor formulas and per-profile localStorage persistence
- `src/lib/supabase/` — browser/server clients, config guard, Auth and material queries
- `supabase/schema.sql` — Postgres tables, RLS policies, RLS role helpers, private `materials` bucket
- `supabase/grants.sql` / `supabase/fix-grants.sql` — explicit `anon`/`authenticated` table privileges + verification query
- `tests/gpa.test.mjs` — unit tests for grading calculations (`npm test`)
- `docs/futkit-design-spec.md` — product/design spec (Figma-aligned)

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure Supabase keys in `.env.local` (Dashboard → Project Settings → API):
   - `NEXT_PUBLIC_SUPABASE_URL` — project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — publishable/anon key (safe for browser)
   - `SUPABASE_SERVICE_ROLE_KEY` — optional, server-only admin scripts (never exposed to browser)
3. In Supabase SQL Editor, run `supabase/schema.sql`, then `supabase/grants.sql` if PostgREST reports `permission denied for table ...`.
4. In Supabase Auth, create accounts and set `public.profiles.role` to `rep` or `admin`. New users default to `student`.
5. Start the dev server:
   ```bash
   npm run dev
   ```
6. Verify:
   ```bash
   npm test
   npx tsc --noEmit
   npm run build
   ```

## Supabase access model
- `student`: browses verified courses/materials, practises CBT, saves to offline library, uses the GPA calculator.
- `rep`: uploads material drafts (`verified = false`) into a private `materials` bucket under their user ID folder.
- `admin`: reviews drafts, sets `verified = true` to publish, unpublishes or deletes.
- `/api/materials/[id]/download` issues short-lived signed URLs only for verified materials (or the owner/admin).
- `/api/materials/[id]/view` streams the same files inline (`Content-Disposition: inline`, Range support) for `/courses/[code]/read/[id]`: PDF.js renders PDFs page-by-page with zoom, search, and `?page=N` deep links; `.docx` is rendered inline with Mammoth and `.pptx` slide text with JSZip (no Python or external viewer needed). "Save offline" caches the full file in the Cache API/service worker, separate from "Read online" and "Download".
- GPA calculator state is localStorage-first, scoped per `school|department|level|semester`, with an explicit "Save to Hub" snapshot and cloud backup table `public.gpa_snapshots` for signed-in users.

## Grading rules & handbook verification
`src/config/grading.ts` holds grade points (`A=5 … F=0`), indicative score ranges, indicative degree classification bands, and a placeholder carryover/retake policy. UI labels classification bands **"Indicative (verify against your official FUTMINNA Student Handbook)"**. Update this file once the official handbook is confirmed.
