import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('resource upload and storage policies require administrator access', async () => {
  const migration = await readFile('supabase/migrations/20261229_admin_only_resource_access.sql', 'utf8')
  const schema = await readFile('supabase/schema.sql', 'utf8')
  assert.match(migration, /create policy "rep admin insert materials"[\s\S]*?with check \([\s\S]*?public\.is_admin\(\)/)
  assert.match(migration, /create policy "rep admin upload own folder"[\s\S]*?with check \([\s\S]*?public\.is_admin\(\)/)
  assert.match(schema, /create policy "admin review materials"[\s\S]*?using \(public\.is_admin\(\)\)/)
  assert.doesNotMatch(migration, /public\.is_rep_or_admin\(\)/)
})

test('administrator account API re-checks role before using service privileges', async () => {
  const route = await readFile('src/app/api/admin/users/route.ts', 'utf8')
  assert.match(route, /client\.auth\.getUser\(\)/)
  assert.match(route, /\.from\("profiles"\)[\s\S]*?\.select\("role"\)[\s\S]*?\.eq\("id", user\.id\)/)
  assert.match(route, /profile\?\.role !== "admin"/)
  assert.match(route, /createAdminClient\(\)/)
  assert.match(route, /You cannot change your own administrator role/)
  assert.match(route, /At least one administrator account must remain/)
})

test('public chrome no longer shows sync status or a course-rep upload link', async () => {
  const pwa = await readFile('src/components/pwa-install.tsx', 'utf8')
  const footer = await readFile('src/components/layout/site-footer.tsx', 'utf8')
  const admin = await readFile('src/components/features/admin/admin-page-client.tsx', 'utf8')
  assert.doesNotMatch(pwa, /Synced|ConnectionBadge/)
  assert.doesNotMatch(footer, /Course rep portal|upload/)
  assert.match(footer, /Admin console/)
  assert.match(admin, /auth\.profile\?\.role === "admin"/)
})
