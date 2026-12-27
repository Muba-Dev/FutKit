-- FutKit core schema (Supabase / Postgres)
-- Run in Supabase Dashboard -> SQL Editor.
-- FUTKIT serves 100L-400L students only (500L students do independent research).

create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type user_role as enum ('student', 'rep', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type material_type as enum ('note', 'past_question', 'revision');
exception when duplicate_object then null; end $$;

-- Schools / Departments / Courses
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  unique (school_id, name)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'student',
  department_id uuid references public.departments(id),
  level text check (level is null or level in ('100L', '200L', '300L', '400L')),
  semester text check (semester is null or semester in ('1st', '2nd')),
  created_at timestamptz not null default now()
);

-- Role helpers (security definer avoids recursive RLS on public.profiles)
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'); $$;

create or replace function public.is_rep_or_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('rep', 'admin')); $$;

-- Auto-create a student profile for every new auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role, level, semester)
  values (new.id, 'student', null, null)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  department_id uuid references public.departments(id) on delete set null,
  code text not null unique,
  title text not null,
  units int not null default 2 check (units between 0 and 30),
  level text not null check (level in ('100L', '200L', '300L', '400L')),
  semester text not null check (semester in ('1st', '2nd')),
  created_at timestamptz not null default now()
);

-- Materials: reps upload drafts (verified=false), only admins publish (verified=true).
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  type material_type not null,
  title text not null,
  session text,
  semester text check (semester is null or semester in ('1st', '2nd')),
  topic text,
  review_status text not null default 'draft'
    check (review_status in ('draft', 'pending_review', 'verified', 'rejected')),
  file_path text not null, -- Supabase Storage object path in private bucket `materials`
  file_size_bytes bigint,
  verified boolean not null default false,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  submitted_at timestamptz,
  rejection_note text,
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.cbt_questions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  topic text,
  question_latex text not null,
  options_json jsonb not null, -- ["A...", "B..."]
  correct_option int not null check (correct_option between 0 and 3),
  explanation_latex text,
  difficulty text default 'medium',
  verified boolean not null default false,
  verified_by uuid references public.profiles(id),
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.cbt_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  mode text not null default 'practice',
  score int,
  total int,
  answers_json jsonb,
  created_at timestamptz not null default now()
);

-- Cloud backup for the GPA calculator's "Save to Hub" action (optional per user)
create table if not exists public.gpa_snapshots (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  scope_key text not null,
  state_json jsonb not null,
  saved_at timestamptz not null default now()
);

-- Indexes
create index if not exists materials_course_verified_idx on public.materials (course_id, verified, created_at desc);
create index if not exists materials_uploaded_by_idx on public.materials (uploaded_by);
create index if not exists cbt_questions_course_verified_idx on public.cbt_questions (course_id, verified);
create index if not exists cbt_attempts_user_idx on public.cbt_attempts (user_id, created_at desc);

-- Explicit privileges (RLS below decides what each role can actually see/write)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select on
  public.schools, public.departments, public.courses,
  public.profiles, public.materials, public.cbt_questions
to anon, authenticated;
grant select, insert, update, delete on
  public.profiles, public.materials, public.cbt_questions, public.cbt_attempts, public.gpa_snapshots
to authenticated;
grant insert, update, delete on public.schools, public.departments, public.courses to authenticated;
grant select on public.profiles to anon;

-- RLS
alter table public.schools enable row level security;
alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.materials enable row level security;
alter table public.cbt_questions enable row level security;
alter table public.cbt_attempts enable row level security;
alter table public.gpa_snapshots enable row level security;

-- Public catalog reads
drop policy if exists "public read schools" on public.schools;
create policy "public read schools" on public.schools for select using (true);
drop policy if exists "public read departments" on public.departments;
create policy "public read departments" on public.departments for select using (true);
drop policy if exists "public read courses" on public.courses;
create policy "public read courses" on public.courses for select using (true);

drop policy if exists "admin manage schools" on public.schools;
create policy "admin manage schools" on public.schools for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin manage departments" on public.departments;
create policy "admin manage departments" on public.departments for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin manage courses" on public.courses;
create policy "admin manage courses" on public.courses for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: user reads/updates own profile (never own role), admins manage roles
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = 'student');
drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin manage profiles" on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- Materials: public sees only verified, reps see and manage only their own unverified drafts;
-- admins can review, verify, reject, and delete any material.
drop policy if exists "read materials" on public.materials;
create policy "read materials" on public.materials for select
  using (verified or uploaded_by = auth.uid() or public.is_admin());

drop policy if exists "rep admin insert materials" on public.materials;
create policy "rep admin insert materials" on public.materials for insert
  with check (public.is_rep_or_admin() and uploaded_by = auth.uid() and verified = false);

drop policy if exists "rep update own drafts" on public.materials;
create policy "rep update own drafts" on public.materials for update
  using (uploaded_by = auth.uid() and verified = false)
  with check (uploaded_by = auth.uid() and verified = false);

drop policy if exists "admin review materials" on public.materials;
create policy "admin review materials" on public.materials for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "delete own drafts or admin" on public.materials;
create policy "delete own drafts or admin" on public.materials for delete
  using (public.is_admin() or (uploaded_by = auth.uid() and verified = false));

-- CBT questions: students see verified questions only, reps draft, admins verify.
drop policy if exists "public read cbt questions" on public.cbt_questions;
create policy "public read cbt questions" on public.cbt_questions for select
  using (verified or uploaded_by = auth.uid() or public.is_admin());
drop policy if exists "rep admin insert cbt questions" on public.cbt_questions;
create policy "rep admin insert cbt questions" on public.cbt_questions for insert
  with check (public.is_rep_or_admin() and uploaded_by = auth.uid() and verified = false);
drop policy if exists "admin verify cbt questions" on public.cbt_questions;
create policy "admin verify cbt questions" on public.cbt_questions for update
  using (public.is_admin()) with check (public.is_admin());

-- Attempts: user owns their attempts
drop policy if exists "read own attempts" on public.cbt_attempts;
create policy "read own attempts" on public.cbt_attempts for select using (auth.uid() = user_id);
drop policy if exists "insert own attempts" on public.cbt_attempts;
create policy "insert own attempts" on public.cbt_attempts for insert with check (auth.uid() = user_id);

-- GPA snapshots: owner only
drop policy if exists "owner read gpa snapshot" on public.gpa_snapshots;
create policy "owner read gpa snapshot" on public.gpa_snapshots for select using (auth.uid() = user_id);
drop policy if exists "owner write gpa snapshot" on public.gpa_snapshots;
create policy "owner write gpa snapshot" on public.gpa_snapshots for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Private storage bucket for uploaded files. Files are served only via short-lived signed
-- URLs issued by /api/materials/[id]/view (inline reader) or /download after verification checks.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'materials', 'materials', false, 26214400,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "rep admin read own files" on storage.objects;
create policy "rep admin read own files" on storage.objects for select
  using (bucket_id = 'materials' and (public.is_admin() or (storage.foldername(name))[1] = auth.uid()::text));

drop policy if exists "rep admin upload own folder" on storage.objects;
create policy "rep admin upload own folder" on storage.objects for insert
  with check (bucket_id = 'materials' and public.is_rep_or_admin() and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "rep admin update own folder" on storage.objects;
create policy "rep admin update own folder" on storage.objects for update
  using (bucket_id = 'materials' and (public.is_admin() or ((storage.foldername(name))[1] = auth.uid()::text and public.is_rep_or_admin())));

drop policy if exists "rep admin delete own folder" on storage.objects;
create policy "rep admin delete own folder" on storage.objects for delete
  using (bucket_id = 'materials' and (public.is_admin() or ((storage.foldername(name))[1] = auth.uid()::text and public.is_rep_or_admin())));
