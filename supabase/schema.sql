-- FutKit core schema (Supabase / Postgres)
-- Run in Supabase SQL editor (adjust as needed).

create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type user_role as enum ('student', 'rep', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type material_type as enum ('note', 'pq', 'revision');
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
  level text,
  semester text,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  department_id uuid references public.departments(id) on delete set null,
  code text not null unique,
  title text not null,
  units int not null default 2,
  level text not null,
  semester text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  type material_type not null,
  title text not null,
  session text,
  file_path text not null, -- Supabase Storage path
  file_size_bytes bigint,
  verified boolean not null default false,
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.cbt_questions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  topic text,
  question_latex text not null,
  options_json jsonb not null, -- ["A...", "B..."]
  correct_option int not null,
  explanation_latex text,
  difficulty text default 'medium',
  created_at timestamptz not null default now()
);

create table if not exists public.cbt_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  course_id uuid not null references public.courses(id) on delete cascade,
  mode text not null default 'practice',
  score int,
  total int,
  answers_json jsonb,
  created_at timestamptz not null default now()
);

-- RLS (starter)
alter table public.schools enable row level security;
alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.materials enable row level security;
alter table public.cbt_questions enable row level security;
alter table public.cbt_attempts enable row level security;

-- Public read for catalog/content
create policy "public read schools" on public.schools for select using (true);
create policy "public read departments" on public.departments for select using (true);
create policy "public read courses" on public.courses for select using (true);
create policy "public read verified materials" on public.materials for select using (verified = true);
create policy "public read cbt questions" on public.cbt_questions for select using (true);

-- Profiles: user reads/updates own profile
create policy "read own profile" on public.profiles for select using (auth.uid() = id);
create policy "update own profile" on public.profiles for update using (auth.uid() = id);

-- Writes: restrict to reps/admins (starter; refine by department ownership)
create policy "rep admin insert materials" on public.materials for insert
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('rep','admin')));
create policy "rep admin update materials" on public.materials for update
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('rep','admin')));

create policy "admin manage courses" on public.courses for all
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Attempts: user owns their attempts
create policy "read own attempts" on public.cbt_attempts for select using (auth.uid() = user_id);
create policy "insert own attempts" on public.cbt_attempts for insert with check (auth.uid() = user_id);
