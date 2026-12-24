-- Course Rep review pipeline.
-- Run after supabase/schema.sql has been applied.

alter table public.materials
  add column if not exists review_status text,
  add column if not exists semester text,
  add column if not exists topic text,
  add column if not exists reviewed_by uuid references public.profiles(id),
  add column if not exists reviewed_at timestamptz,
  add column if not exists submitted_at timestamptz;

alter table public.materials
  drop constraint if exists materials_review_status_check,
  add constraint materials_review_status_check
    check (review_status in ('draft', 'pending_review', 'verified', 'rejected'));

alter table public.materials
  drop constraint if exists materials_semester_check,
  add constraint materials_semester_check
    check (semester is null or semester in ('1st', '2nd'));

update public.materials
set review_status = case
  when verified then 'verified'
  else 'pending_review'
end,
submitted_at = coalesce(submitted_at, created_at),
reviewed_at = case when verified then coalesce(reviewed_at, verified_at) else reviewed_at end,
reviewed_by = coalesce(reviewed_by, verified_by)
where review_status is null;

alter table public.materials
  alter column review_status set default 'draft',
  alter column review_status set not null;

create or replace function public.sync_material_review_state()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  new.verified := new.review_status = 'verified';
  if new.review_status in ('draft', 'pending_review') then
    new.verified_at := null;
    new.verified_by := null;
  end if;
  if new.review_status in ('draft', 'pending_review') and new.submitted_at is null then
    new.submitted_at := coalesce(new.created_at, now());
  end if;
  if new.review_status in ('verified', 'rejected') then
    new.reviewed_at := coalesce(new.reviewed_at, now());
  end if;
  return new;
end;
$$;

drop trigger if exists sync_material_review_state on public.materials;
create trigger sync_material_review_state
  before insert or update on public.materials
  for each row execute function public.sync_material_review_state();

create index if not exists materials_review_status_idx
  on public.materials (review_status, created_at desc);
create index if not exists materials_semester_idx
  on public.materials (semester, created_at desc);

-- Replace the publication-facing material policies with explicit review states.
drop policy if exists "read materials" on public.materials;
create policy "read materials" on public.materials for select
  using (
    review_status = 'verified'
    or uploaded_by = auth.uid()
    or public.is_admin()
  );

drop policy if exists "rep admin insert materials" on public.materials;
create policy "rep admin insert materials" on public.materials for insert
  with check (
    public.is_rep_or_admin()
    and uploaded_by = auth.uid()
    and review_status in ('draft', 'pending_review')
  );

drop policy if exists "rep update own drafts" on public.materials;
create policy "rep update own drafts" on public.materials for update
  using (
    uploaded_by = auth.uid()
    and review_status in ('draft', 'pending_review')
  )
  with check (
    uploaded_by = auth.uid()
    and review_status in ('draft', 'pending_review')
  );

drop policy if exists "admin review materials" on public.materials;
create policy "admin review materials" on public.materials for update
  using (public.is_admin())
  with check (public.is_admin());
