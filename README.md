# FutKit — FUTMINNA Academic Hub

FutKit is an independent, installable study companion for FUTMINNA students (`100L`–`400L`): course hubs, lecture notes, solved past questions, CBT practice, offline saved materials, and a 5.00-scale GPA/CGPA calculator.

## Stack
- **Frontend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **UI:** shadcn-style component patterns, KaTeX for maths
- **Backend/DB/Auth/Storage:** Supabase (PostgreSQL + Auth + private Storage bucket)
- **PWA:** `public/manifest.webmanifest`, app icons, `public/study-worker.js` offline cache

## System architecture

```text
Student / Admin browser or installed PWA
        │
        ├── Next.js App Router: pages, responsive UI, route handlers
        ├── Supabase browser client: user session and RLS-scoped reads/writes
        └── Service worker: app shell and explicitly saved study files
                 │
                 ├── Supabase Auth: identity and session
                 ├── PostgreSQL: profiles, course catalog, materials, CBT banks, attempts
                 └── Private Storage: source files; never public bucket URLs

Admin-only server paths
        ├── /api/admin/users: verifies session + profiles.role before using Auth Admin API
        └── /api/materials/*: verifies material visibility before issuing file responses
```

- **Presentation:** `src/app/` owns route entry points; `src/components/features/` owns domain screens; `src/components/layout/` owns shared navigation and shell. The same compact four-item navigation is used on small screens and expands to labeled navigation at desktop widths.
- **Application services:** `src/hooks/` coordinates client session and live data; `src/lib/supabase/queries.ts` contains browser-side catalog and resource operations. UI role checks improve navigation, but are never treated as authorization.
- **Identity and authorization:** Supabase Auth identifies the user. `public.profiles.role` is the authorization source; PostgreSQL row-level security (RLS) is the enforcement layer for catalog, profile, material, CBT and storage operations.
- **CBT content pipeline:** the admin console imports original question JSON against a verified same-course material, previews it privately, and publishes only after admin verification. A reusable course-scoped loader prefers verified Supabase rows and explicitly reports when it falls back to local starter questions.
- **Exam configuration:** `public.cbt_course_blueprints` stores admin-managed course counts, time limits, and shuffle settings. The seeded shuffle helper returns its seed for the active attempt to persist; draft content is not treated as verified.
- **Privileged server operations:** the Supabase service-role key is server-only. Admin API routes first validate the request's Supabase session and current profile role, then perform the narrowly scoped privileged operation. Never prefix this key with `NEXT_PUBLIC_` or import `src/lib/supabase/admin.ts` into a client component.
- **Offline behavior:** the service worker caches the app shell and static assets. Study files are cached only through the explicit Save offline flow; offline copies do not grant access to new private resources.

### Roles and resource lifecycle

| Capability | Student | Legacy rep account | Admin |
| --- | --- | --- | --- |
| Browse and read verified materials | Yes | Yes | Yes |
| Upload or change material records/files | No | No | Yes |
| Verify, reject, publish, or delete materials | No | No | Yes |
| Assign Student/Admin roles | No | No | Yes |
| Use student study tools | Yes | Yes | Yes |

1. An administrator uploads a file into the private `materials` bucket and creates a `pending_review` material record.
2. The record remains private to administrators until an administrator verifies it. Verification changes the review state and makes the material available through the public catalog and checked reader/download routes.
3. Admin role changes go through `/api/admin/users`. The route re-checks the signed-in user's current database role on every request, prevents self-demotion, and protects the last administrator account.
4. RLS and Storage policies independently reject non-admin uploads and edits, even if a user bypasses the interface or calls Supabase directly.

## Project structure
- `src/app/` — App Router pages (`/`, `/hub`, `/courses`, `/courses/[code]`, `/courses/[code]/read/[id]`, `/cbt/[code]`, `/tools`, `/library`, `/admin`) and `/api/materials/[id]/view` + `/api/materials/[id]/download`
- `src/app/api/admin/users/` — server-verified administrator account listing and role assignment
- `src/components/features/` — home, hub, courses, CBT, tools (including `gpa/`), auth, admin question authoring/review
- `src/lib/cbt/question-bank.ts` + `src/hooks/use-cbt-question-bank.ts` — import validation, seeded exam preparation, verified question loading, and local fallback
- `content/cbt-drafts/` — source-cited COS101/GST111 question drafts for admin preview; not published or marked verified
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
   - `SUPABASE_SERVICE_ROLE_KEY` — required for admin account management; server-only (never exposed to browser)
3. In Supabase SQL Editor, run `supabase/schema.sql`, then `supabase/grants.sql` if PostgREST reports `permission denied for table ...`.
4. For an existing installation, run `supabase/migrations/20261229_admin_only_resource_access.sql` after the course review migration, then `supabase/migrations/20261230_cbt_question_pipeline.sql`. New installations can use the final policies and tables in `supabase/schema.sql`.
5. Configure `SUPABASE_SERVICE_ROLE_KEY` on the server to enable admin account management. It is not needed in browser code.
6. Create the first admin account in Supabase Auth, then grant the administrator role to that trusted user's profile from the Supabase SQL Editor:
   ```sql
   update public.profiles
   set role = 'admin'::public.user_role
   where id = (select id from auth.users where email = 'admin@example.com');
   ```
   Thereafter, admins can grant or remove administrator access from **Admin console → Account access**. New users remain students by default.
7. Start the dev server:
   ```bash
   npm run dev
   ```
8. Verify:
   ```bash
   npm test
   npx tsc --noEmit
   npm run build
   ```

## Supabase access model
- `student`: browses verified courses/materials, practises CBT, saves to offline library, uses the GPA calculator.
- `rep`: retained as a legacy role for existing accounts; it does not grant upload, publication, or admin-console access.
- `admin`: uploads, verifies, rejects, publishes, and deletes resources; may grant or remove administrator access from other accounts.
- Resource upload requires both authenticated admin identity and `public.is_admin()` in the database/storage policies. New records are not visible to students until verified.
- CBT question drafts require a verified source material for the same course; only admins can create, delete, or publish them. RLS rechecks the source/course match and source verification when a question is published. Students can report issues on verified questions; those reports are private to the reporter and administrators.
- Course CBT blueprints are public-read/admin-write. If no approved blueprint exists, clients should not claim a course-specific official exam duration; the local starter bank remains available offline.
- The question loader, exam-preparation helper, and student report button are reusable integration points. The active CBT screen must connect them to its attempt state before database banks, course blueprints, source links, and reports are live in the student flow.
- `/api/materials/[id]/download` issues short-lived signed URLs only for verified materials (or the owner/admin).
- `/api/materials/[id]/view` streams the same files inline (`Content-Disposition: inline`, Range support) for `/courses/[code]/read/[id]`: PDF.js renders PDFs page-by-page with zoom, search, and `?page=N` deep links; `.docx` is rendered inline with Mammoth and `.pptx` slide text with JSZip (no Python or external viewer needed). "Save offline" caches the full file in the Cache API/service worker, separate from "Read online" and "Download".
- `/api/admin/users` checks the caller's current admin role before using the server-only Supabase service role to list account emails and update profile roles; it prevents self-demotion and removal of the final admin.
- GPA calculator state is localStorage-first, scoped per `school|department|level|semester`, with an explicit "Save to Hub" snapshot and cloud backup table `public.gpa_snapshots` for signed-in users.

## Grading rules & handbook verification
`src/config/grading.ts` holds grade points (`A=5 … F=0`), indicative score ranges, indicative degree classification bands, and a placeholder carryover/retake policy. UI labels classification bands **"Indicative (verify against your official FUTMINNA Student Handbook)"**. Update this file once the official handbook is confirmed.
