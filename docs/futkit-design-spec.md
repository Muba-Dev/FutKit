# FutKit — FUTMINNA Academic Hub (Design Spec)

**Product name (working):** FutKit  
**Tagline:** Everything you need to study smarter at FUTMINNA.  
**Platform:** Mobile-first responsive web app + PWA (installable, offline-capable)  
**Audience:** FUTMINNA students (100L–500L), mostly on Android phones, mixed network quality, many night readers.

## 1. Product Goals
- Help a student find the right material in **under 5 seconds** (no forced signup).
- Outperform AET Learning Hub with **personalization, structure, trust, and tools** (not just a link list).
- Make exam prep end-to-end: **discover course → read notes → solve PQs → practice CBT → track progress**.
- Work reliably on **slow data** and **offline** (PWA).

## 2. What Out-smarts AET Learning Hub (Key Improvements)
| AET Learning Hub (current) | FutKit (proposed) |
|---|---|
| Generic level links and search | Instant smart search (course code/topic/session) + zero-login personalization |
| No saved context | "My Hub" remembers school/department/level/semester locally |
| Resources feel like a list | Structured Course Hub per course (Notes, PQs, CBT, Formula sheet) |
| No practice engine | Built-in FUTMINNA CBT simulator with modes, timer, analytics, review |
| No study utilities | CGPA calculator (5.0) + target predictor + offline library manager |
| No trust/quality signals | Verified-by-course-rep badges, update dates, file size/type, report issue |
| Light only | True dark mode for night reading + low-data mode |
| No clear admin workflow | Clean course-rep upload portal with tagging & review status |

## 3. Information Architecture
- **Public (no login):** Landing, Explore (Levels/Schools/Departments/Courses), Course Hub, CBT Practice, Tools, Offline Library (local)
- **Personalized (local profile, no auth):** My Hub, pinned courses, continue studying, downloads
- **Authenticated (role-based):** Course Rep / Admin upload portal, content moderation

**Primary nav (mobile bottom):** Home, Courses, CBT, Tools, Library  
**Primary nav (desktop sidebar/top):** My Hub, Courses, CBT Practice, Tools, Offline Library, (Admin)

## 4. User Flows (Low-Fidelity)

### Flow A — First-time student (0 friction)
1. **Landing** → sees value prop + big search + "Set My Department & Level".
2. Selects **School → Department → Level (100L–500L) → Semester** (saved to device).
3. Lands on **My Hub** personalized to their selection (no account).
4. Taps a pinned course → **Course Hub** → reads note / opens PQ / starts CBT.

### Flow B — Find a resource fast (returning)
1. **Landing/My Hub** → types `CHM101` in search.
2. Sees instant results (Course, Notes, Past Questions, CBT).
3. Opens **CHM101 Course Hub** → downloads PDF for offline or reads online.

### Flow C — CBT exam practice
1. **Course Hub → CBT Practice** (or CBT nav) → **Setup modal**.
2. Chooses **Practice** (instant answers) or **Exam** (strict timer) + question count.
3. **Active test**: answers, flags, navigates grid, watches timer.
4. Submits → **Results & analytics**: score, grade, topic strengths, review wrong answers.
5. CTA: **Retake failed questions** / **Back to course**.

### Flow D — CGPA planning
1. **Tools** → CGPA Calculator.
2. Adds courses/units/grades (A–F, 5.0 scale) → sees GPA/CGPA.
3. Uses **Target CGPA Predictor** ("What do I need next semester?").

### Flow E — Course Rep upload (admin)
1. **Admin Portal** (verified) → drag-drop PDF / add CBT questions.
2. Tags **School, Department, Level, Semester, Course code, Session, Type**.
3. Submits → status **Pending review → Published** (with verified badge).

## 5. Low-Fidelity Wireframes (Screen-by-Screen)

### S1. Landing + Instant Personalization (Mobile 375px)
```
[Top bar: FutKit logo | Dark mode | Install App]
[Hero: "Your FUTMINNA study resources, in one place."]
[Sub: Notes, solved past questions & CBT practice — built for 100L-500L.]
[Search bar: 🔍 "Search course code e.g. CHM101, topic, or past question..."]
[Primary CTA: Personalize my hub] [Secondary: Browse courses]
[Quick selector card]
  School [SEET ▾]  Department [Computer Science ▾]
  Level [100L 200L 300L 400L 500L]  Semester [1st 2nd]
  [Start studying →]  (no login required)
[Trust row: "Built for FUTMINNA • Works offline • Free"]
[Popular this week: CHM101  MTH101  PHY101  COS101]
[Bottom nav: Home | Courses | CBT | Tools | Library]
```

### S2. Personalized Dashboard — "My Hub"
```
[Greeting: "Good evening, Mubarak 👋"  Level: 200L • Comp Sci • 2nd Sem  (Edit)]
[Exam countdown banner: "First semester exams in 24 days"  View plan]
[Continue Studying card]
  [MTH201 - Mathematical Methods I]  "Last read: Linear Algebra notes"
  [Resume →]
[Quick-access tiles (2x2)]
  [CBT Practice] [Past Questions] [CGPA Calculator] [Offline Downloads]
[Pinned courses (this semester)]
  [COS201] [MTH201] [STA201] [CSC203]  (each: code, title, units, badges)
[Recently added / Verified updates feed]
```

### S3. Level & Department Course Directory
```
[Search + filter icon]
[Filter pills: Level 100L..500L | School dropdown | Semester 1st/2nd | Sort]
[Chips: SEET SICT SIPET SET SPS SLS SAAT SSTE SIT]
[Course cards grid/list]
  [MTH101] 3 Units  [CBT] [PQ]
  Elementary Mathematics I
  📄 12 notes  ❓ 8 PQ sets  • Updated 2d ago
  [Open] [☆ Bookmark]
```

### S4. Single Course Hub (e.g., MTH101)
```
[Breadcrumb: Courses > 100L > MTH101]
[Header: MTH101 — Elementary Mathematics I | 3 Units | 100L | 1st Sem]
[Actions: Bookmark | Save for offline | Share]
[Tabs: Study Notes | Solved Past Questions | CBT Practice | Quick Revision]
-- Tab: Study Notes --
  [Note card: "Set Theory & Functions"  PDF • 2.4 MB • Read Online | ⬇ Save]
  [Note card: "Indices & Logarithms"     PDF • 1.1 MB • Read Online | ⬇ Save]
-- Tab: Solved Past Questions --
  [Session accordion: 2023/2024] (12 questions) [View solutions toggle]
  [Session accordion: 2022/2023]
-- Tab: CBT Practice --
  [Launch card: 120 questions • Avg score 68% • Best 84%] [Start Practice]
-- Tab: Quick Revision --
  [Formula/summary bite-size cards]
```

### S5. CBT Simulator (3 states)
```
STATE 1 — Setup Modal
  Mode: (•) Practice (instant answers)  ( ) Exam (strict timer)
  Questions: [10] [20] [40] [All]
  Topics: [All ▾]
  [Start CBT]

STATE 2 — Active Test
  [Top: MTH101 CBT | Q 8/40 | ⏱ 18:42 | Flag]
  [Question card: "If log₂(x)=3, find x."  (KaTeX-rendered)]
  [Options A B C D — large tap targets]
  [Question navigator grid: answered=green, flagged=amber, current=navy]
  [Prev] [Next]  [Submit]

STATE 3 — Results & Analytics
  [Score ring: 72%  | Grade: B | Pass badge]
  [Stats: 29/40 correct • 8 wrong • 3 skipped • 14m 22s]
  [Topic breakdown bars: Algebra 90% | Calculus 55% | Trig 70%]
  [Review wrong answers (with explanations)]
  [Retake failed questions] [Back to Course Hub]
```

### S6. Student Tools
```
[CGPA Calculator (5.0 scale)]
  Course name | Units | Grade (A-F)  [+ Add row]
  [Calculate]  Result: GPA 3.85 / 5.00
  [Target CGPA Predictor: "To reach 4.20, you need avg 4.60 next sem"]
[Offline Library Manager]
  Storage used: 24 MB • 6 files saved  [Low-data mode toggle]
  [Saved item: MTH101 Set Theory.pdf  2.4MB  Remove | Open]
```

### S7. Admin / Course Rep Upload Portal (Desktop)
```
[Sidebar: Overview | Uploads | CBT Bank | Reports]
[Upload dropzone: "Drag & drop PDFs here"]
[Metadata form: Course code, Title, School, Dept, Level, Semester, Session, Type]
[CBT question editor: question, options A-D, correct, explanation, topic]
[Uploads table: File | Course | Tag | Status (Pending/Published) | Action]
```

## 6. Visual Design System

### Color Tokens
- **Brand/Navy (primary):** `#1E1B4B` (ink), `#312E81` (hover)
- **Accent/Amber (CTA, highlight):** `#F59E0B`, soft `#FEF3C7`
- **Success/Emerald (pass, answered):** `#10B981`, soft `#D1FAE5`
- **Danger:** `#EF4444` (wrong)  | **Warning:** `#F59E0B` (flagged)
- **Light bg:** `#F8FAFC` page, `#FFFFFF` card, `#E2E8F0` border, `#0F172A` text, `#475569` muted
- **Dark bg:** `#0B1220` page, `#111B2E` card, `#24324A` border, `#F1F5F9` text, `#94A3B8` muted

### Typography
- **Headings/UI:** Plus Jakarta Sans (700/600/500)
- **Body:** Plus Jakarta Sans (400/500), 16px base, 1.6 line-height
- **Course codes/data:** JetBrains Mono / ui-monospace (e.g., `MTH101`, timers, scores)

### Spacing & Radius
- 4px base grid (8/12/16/24/32/48)
- Radius: cards 16px, buttons 12px, pills 999px, inputs 10px
- Shadow: soft `0 1px 2px rgba(15,23,42,.06), 0 8px 24px rgba(15,23,42,.06)`

### Core Components (Figma library)
- Buttons (primary/secondary/ghost/destructive, icon, loading)
- Inputs (search with icon, select, chip-select, file dropzone)
- Course card (code, title, meta, badges, bookmark)
- Resource row (type icon, title, size, Read/Download)
- Badges (CBT, PQ, Notes, Verified, New, Level)
- Tabs, accordion (sessions), modal/sheet
- CBT option (default/selected/correct/wrong/disabled)
- Question navigator dot (unanswered/answered/flagged/current)
- Progress/score ring, stat tile, toast, skeleton loader
- Mobile bottom nav, desktop sidebar, top bar with theme toggle

## 7. Responsive Behavior
- **Mobile (375px):** single column, bottom nav, sticky search/CTA, sheets/modals for setup, horizontal scroll pills.
- **Desktop (1440px):** sidebar + content + right context panel, 3-4 column course grid, split CBT layout (question + navigator).

## 8. Accessibility, Performance & Trust
- WCAG AA contrast, 44px min tap targets, visible focus rings, keyboard-navigable CBT.
- KaTeX for math (sharp, accessible) instead of images.
- Skeleton loaders, optimistic UI, cached lists; "Low-data mode" (hide thumbnails, prefer text).
- PWA: install prompt, offline badge, cached downloads, `theme-color`.
- Trust: "Verified by Course Rep" label, last-updated timestamp, report-an-issue link.

## 9. Handoff Notes (for Dev)
- Stack: Next.js App Router + Tailwind + shadcn/ui + next-pwa/Serwist + Supabase + KaTeX.
- Model: `schools -> departments -> courses -> materials/past_questions/cbt_questions`.
- Store personalization + downloads index in localStorage/IndexedDB; sync when auth exists.
- Route ideas: `/`, `/hub`, `/courses`, `/courses/[code]`, `/cbt/[code]`, `/tools`, `/library`, `/admin`.
- This prototype (`prototype/index.html`) demonstrates the high-fidelity UI, key states, and interactions for mobile/desktop.
