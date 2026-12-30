-- Source-traceable CBT drafts, course blueprints, and student issue reports.
-- Apply after 20261229_admin_only_resource_access.sql.

alter table public.cbt_questions
  add column if not exists source_material_id uuid references public.materials(id) on delete restrict,
  add column if not exists source_page integer,
  add column if not exists reviewed_at timestamptz;

alter table public.cbt_attempts
  add column if not exists random_seed text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'cbt_questions_source_page_positive'
      and conrelid = 'public.cbt_questions'::regclass
  ) then
    alter table public.cbt_questions
      add constraint cbt_questions_source_page_positive
      check (source_page is null or source_page > 0);
  end if;
end $$;

create table if not exists public.cbt_course_blueprints (
  course_id uuid primary key references public.courses(id) on delete cascade,
  question_count integer not null check (question_count between 1 and 200),
  time_limit_minutes integer not null check (time_limit_minutes between 1 and 300),
  shuffle_questions boolean not null default true,
  shuffle_options boolean not null default false,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.cbt_question_reports (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.cbt_questions(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('answer_key', 'question_text', 'options', 'explanation', 'other')),
  details text check (details is null or length(details) <= 1200),
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  admin_note text check (admin_note is null or length(admin_note) <= 1200),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists cbt_question_reports_open_idx
  on public.cbt_question_reports (status, created_at desc);
create index if not exists cbt_question_reports_question_idx
  on public.cbt_question_reports (question_id, created_at desc);
create unique index if not exists cbt_question_reports_one_open_per_user_idx
  on public.cbt_question_reports (question_id, reporter_id) where status = 'open';

alter table public.cbt_course_blueprints enable row level security;
alter table public.cbt_question_reports enable row level security;

grant select on public.cbt_course_blueprints to anon, authenticated;
grant insert, update, delete on public.cbt_course_blueprints to authenticated;
grant select, insert on public.cbt_question_reports to authenticated;
grant update on public.cbt_question_reports to authenticated;
grant all on public.cbt_course_blueprints, public.cbt_question_reports to service_role;

drop policy if exists "public read cbt course blueprints" on public.cbt_course_blueprints;
create policy "public read cbt course blueprints" on public.cbt_course_blueprints
  for select using (true);

drop policy if exists "admin manage cbt course blueprints" on public.cbt_course_blueprints;
create policy "admin manage cbt course blueprints" on public.cbt_course_blueprints
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "read own or admin cbt question reports" on public.cbt_question_reports;
create policy "read own or admin cbt question reports" on public.cbt_question_reports
  for select using (reporter_id = auth.uid() or public.is_admin());

drop policy if exists "students report cbt questions" on public.cbt_question_reports;
create policy "students report cbt questions" on public.cbt_question_reports
  for insert with check (
    reporter_id = auth.uid()
    and status = 'open'
    and exists (
      select 1 from public.cbt_questions q
      where q.id = question_id and q.verified = true
    )
  );

drop policy if exists "admin review cbt question reports" on public.cbt_question_reports;
create policy "admin review cbt question reports" on public.cbt_question_reports
  for update using (public.is_admin()) with check (public.is_admin());

-- Drafts must cite a verified source for the same course; publication repeats that check.
drop policy if exists "rep admin insert cbt questions" on public.cbt_questions;
drop policy if exists "admin create source-backed cbt drafts" on public.cbt_questions;
create policy "admin create source-backed cbt drafts" on public.cbt_questions
  for insert with check (
    public.is_admin()
    and uploaded_by = auth.uid()
    and verified = false
    and source_material_id is not null
    and exists (
      select 1 from public.materials m
      where m.id = source_material_id
        and m.course_id = cbt_questions.course_id
        and m.verified = true
        and m.review_status = 'verified'
    )
  );

drop policy if exists "admin verify cbt questions" on public.cbt_questions;
drop policy if exists "admin verify source-backed cbt questions" on public.cbt_questions;
create policy "admin verify source-backed cbt questions" on public.cbt_questions
  for update using (public.is_admin())
  with check (
    public.is_admin()
    and (
      not verified
      or (
        source_material_id is not null
        and exists (
          select 1 from public.materials m
          where m.id = source_material_id
            and m.course_id = cbt_questions.course_id
            and m.verified = true
            and m.review_status = 'verified'
        )
      )
    )
  );

drop policy if exists "admin delete cbt question drafts" on public.cbt_questions;
create policy "admin delete cbt question drafts" on public.cbt_questions
  for delete using (public.is_admin() and verified = false);

drop policy if exists "admin review materials" on public.materials;
create policy "admin review materials" on public.materials
  for update using (public.is_admin())
  with check (
    public.is_admin()
    and not exists (
      select 1 from public.cbt_questions q
      where q.source_material_id = materials.id
        and q.verified = true
        and (
          not materials.verified
          or materials.review_status <> 'verified'
          or materials.course_id <> q.course_id
        )
    )
  );
