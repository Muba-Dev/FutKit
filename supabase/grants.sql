-- Run this in Supabase Dashboard -> SQL Editor if PostgREST returns
-- "permission denied for table ..." after applying supabase/schema.sql.
-- RLS policies in schema.sql remain the source of truth for access control.

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;

grant select on
  public.schools, public.departments, public.courses,
  public.profiles, public.materials, public.cbt_questions
to anon, authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.materials,
  public.cbt_questions,
  public.cbt_attempts,
  public.gpa_snapshots
to authenticated;

-- Admin-only catalog writes are enforced by RLS on these tables.
grant insert, update, delete on
  public.schools,
  public.departments,
  public.courses
to authenticated;

grant select on public.profiles to anon;
