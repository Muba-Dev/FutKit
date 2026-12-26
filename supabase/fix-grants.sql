-- Run in Supabase Dashboard -> SQL Editor for project btdqbhltosfogeubodjp:
-- https://supabase.com/dashboard/project/btdqbhltosfogeubodjp/sql/new
-- Then copy the output of the final SELECT back to FUTKIT setup.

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

-- Also make sure the API roles can execute the RLS helper functions.
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_rep_or_admin() to anon, authenticated;

select
  has_table_privilege('anon', 'public.courses', 'SELECT') as anon_courses_select,
  has_table_privilege('authenticated', 'public.materials', 'INSERT') as auth_materials_insert,
  has_schema_privilege('anon', 'public', 'USAGE') as anon_public_usage,
  (select count(*) from pg_policies where schemaname = 'public') as rls_policies;
