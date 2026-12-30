-- Resource uploads and account-role management are administrator-only.
-- Run after 20261224_course_rep_review.sql.

drop policy if exists "rep admin insert materials" on public.materials;
create policy "rep admin insert materials" on public.materials for insert
  with check (
    public.is_admin()
    and uploaded_by = auth.uid()
    and review_status in ('draft', 'pending_review')
    and verified = false
  );

drop policy if exists "rep update own drafts" on public.materials;
create policy "rep update own drafts" on public.materials for update
  using (
    public.is_admin()
    and uploaded_by = auth.uid()
    and review_status in ('draft', 'pending_review')
  )
  with check (
    public.is_admin()
    and uploaded_by = auth.uid()
    and review_status in ('draft', 'pending_review')
  );

drop policy if exists "delete own drafts or admin" on public.materials;
create policy "delete own drafts or admin" on public.materials for delete
  using (public.is_admin());

drop policy if exists "rep admin insert cbt questions" on public.cbt_questions;
create policy "rep admin insert cbt questions" on public.cbt_questions for insert
  with check (
    public.is_admin()
    and uploaded_by = auth.uid()
    and verified = false
  );

drop policy if exists "rep admin upload own folder" on storage.objects;
create policy "rep admin upload own folder" on storage.objects for insert
  with check (
    bucket_id = 'materials'
    and public.is_admin()
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "rep admin update own folder" on storage.objects;
create policy "rep admin update own folder" on storage.objects for update
  using (bucket_id = 'materials' and public.is_admin())
  with check (bucket_id = 'materials' and public.is_admin());

drop policy if exists "rep admin delete own folder" on storage.objects;
create policy "rep admin delete own folder" on storage.objects for delete
  using (bucket_id = 'materials' and public.is_admin());
