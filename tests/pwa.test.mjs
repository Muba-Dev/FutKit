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
  assert.match(worker, /request\.mode === "navigate"|request.mode !== 'navigate'|request\.mode === 'navigate'|request.mode === 'navigate'/)
})
