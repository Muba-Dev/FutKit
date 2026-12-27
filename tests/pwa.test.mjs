import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('manifest provides installable PWA metadata', async () => {
  const manifest = JSON.parse(await readFile('public/manifest.webmanifest', 'utf8'))
  assert.equal(manifest.name, 'FUTKIT · FUTMINNA Student Study Hub')
  assert.equal(manifest.display, 'standalone')
  assert.equal(manifest.start_url, './')
  assert.equal(manifest.scope, './')
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'))
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512'))
  assert.ok(manifest.shortcuts?.length >= 3)
})

test('app registers the offline worker and exposes install handling', async () => {
  const layout = await readFile('src/app/layout.tsx', 'utf8')
  const pwa = await readFile('src/components/pwa-install.tsx', 'utf8')
  const worker = await readFile('public/study-worker.js', 'utf8')
  assert.match(layout, /PwaInstall/)
  assert.match(pwa, /study-worker\.js/)
  assert.match(pwa, /beforeinstallprompt/)
  assert.match(pwa, /Add to Home Screen/)
  assert.match(pwa, /registration\.update/)
  assert.match(worker, /cacheShell/)
})

test('course rep migration contains review states and RLS publication guards', async () => {
  const migration = await readFile('supabase/migrations/20261224_course_rep_review.sql', 'utf8')
  assert.match(migration, /pending_review/)
  assert.match(migration, /verified/)
  assert.match(migration, /rejected/)
  assert.match(migration, /review_status/)
  assert.match(migration, /public\.is_admin/)
})

test('import report does not persist authentication credentials', async () => {
  const report = await readFile('content/import-report.json', 'utf8')
  assert.doesNotMatch(report, /adminPassword/)
  assert.doesNotMatch(report, /Mubarakayo/)
})
