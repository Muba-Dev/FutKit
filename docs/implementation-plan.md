# FutKit Implementation Plan (FUTMINNA)

## Product goal
FutKit helps FUTMINNA students find the right course materials fast, study offline, and practice real past-question CBTs. It must feel trustworthy, fast on low-end phones, and easy to use during exams.

## 1) Repo strategy (recommended): single repo

**Use one repo for now (this repo). Do not split frontend/backend yet.**

### Why
- **Faster delivery:** one deploy, one codebase, one auth/session model.
- **Fits the stack:** Next.js App Router handles UI + server routes/actions; Supabase handles DB/Auth/Storage.
- **Fewer bugs:** shared TypeScript types (Course/Material/Question/Attempt/Profile).
- **Simpler PWA:** one origin for install, caching, and offline assets.
- **Small-team friendly:** best for a solo/small build.

### Split later only if
- a separate backend team appears,
- heavy background jobs/queues are needed,
- or multiple clients need independent releases.

## 2) Architecture

- **Frontend/UI:** Next.js (App Router) + TypeScript + Tailwind (FutKit design tokens)
- **Backend services:** Supabase (Postgres + Auth + Storage + RLS)
- **Math:** KaTeX
- **Offline/PWA:** web manifest + service worker (Serwist/next-pwa), offline save for PDFs/question sets

### Suggested structure
- `src/app/*` routes/pages
- `src/components/ui/*` reusable primitives
- `src/components/features/*` feature components
- `src/components/layout/*` shell/nav
- `src/lib/*` supabase, queries, offline, utils
- `src/types/*` shared types
- `src/config/*` constants
- `supabase/` schema/migrations

## 3) Who uploads files? (important)

**Recommended: Admin/Course Rep uploads through an admin portal (not developer-only).**

### Roles
- **Student:** browse, practice CBT, save offline.
- **Course Rep (trusted):** upload drafts for assigned department/courses.
- **Admin (you/trusted staff):** review, verify, publish/unpublish, manage catalog.
- **Developer:** builds/maintains system and does initial bulk import.

### Safe workflow
1. Rep/Admin uploads PDF + metadata (course, session, semester, type).
2. Stored in Supabase Storage + DB record as `verified=false` (pending).
3. Admin reviews (correct course/session/readable/not duplicate).
4. Admin publishes (`verified=true`) -> students see it.
5. Students can save for offline.

### For your current files (you already have PQs)
- **Now:** developer performs a **one-time bulk import** of existing past questions.
- **Next:** use Admin Portal for ongoing uploads so developers are not a bottleneck.

## 4) PWA / offline (must-have)

- Installable (Add to Home Screen).
- App shell loads offline.
- Student taps **Save offline** on notes/PQs.
- Offline Library shows saved items, size, status, remove.
- Cached question sets can be practiced offline.
- Show offline banner/state clearly.

Caching rules:
- Cache app shell/static assets.
- Cache recently viewed course metadata.
- Cache PDFs/question packs only on explicit user action.

## 5) Step-by-step build plan

### Phase A - Foundation
1. Create UI primitives and layout components.
2. Split current single-page Figma UI into real Next.js routes (same design).
3. Add shared types/config/constants.

### Phase B - Student core
4. Personalization (level/department/semester) persisted locally.
5. Course directory search/filter.
6. Course hub tabs (Notes/PQs/CBT/Revision) with loading/empty/error states.
7. KaTeX for math questions/notes.

### Phase C - CBT
8. CBT setup (mode/count/time).
9. CBT session (timer, select, flag, submit confirm).
10. Results/review/explanations.
11. Save attempts (local, then Supabase).

### Phase D - Admin/content
12. Supabase Auth + profile roles.
13. Protect `/admin` (server + RLS).
14. Upload material form (Storage + metadata).
15. Review/publish/verify workflow.
16. Bulk import existing PQ files.

### Phase E - PWA & quality
17. Service worker + offline caching.
18. Save-offline/download manager.
19. SEO, accessibility, performance, analytics/error logging.

## 6) Components to create

### UI primitives (`src/components/ui`)
- `button.tsx`, `input.tsx`, `select.tsx`, `textarea.tsx`
- `card.tsx`, `badge.tsx`, `tabs.tsx`, `modal.tsx`
- `progress.tsx`, `skeleton.tsx`, `empty-state.tsx`, `toast.tsx`

### Layout (`src/components/layout`)
- `app-shell.tsx`, `topbar.tsx`, `sidebar.tsx`, `mobile-nav.tsx`, `page-header.tsx`

### Features
- `home/`: hero, personalization form
- `hub/`: continue card, quick actions, pinned courses
- `courses/`: filters, course list/card, material row, PQ list
- `cbt/`: setup, question card, timer, results/review
- `tools/`: CGPA calculator, target GPA
- `library/`: save-offline button, offline list, offline banner, install button
- `admin/`: guard, upload form, materials table, verify/publish controls

### Shared
- `src/types/index.ts`
- `src/config/constants.ts`
- `src/lib/queries/*`, `src/lib/offline/*`

## 7) Quality bar (standout for university students)
- Mobile-first, fast, low-data friendly.
- Works offline and installable as PWA.
- Trusted/verified content labels.
- Real CBT practice with explanations.
- Accessible, clear empty/loading/error states.
- Secure role-based uploads (no unverified public uploads).
