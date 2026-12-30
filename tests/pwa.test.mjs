import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { inflateSync } from 'node:zlib'
import test from 'node:test'

function readPng(path) {
  return readFile(path).then(buffer => {
    assert.equal(buffer.toString('hex', 0, 8), '89504e470d0a1a0a')
    const width = buffer.readUInt32BE(16)
    const height = buffer.readUInt32BE(20)
    const chunks = []
    for (let offset = 8; offset < buffer.length;) {
      const length = buffer.readUInt32BE(offset)
      const type = buffer.toString('ascii', offset + 4, offset + 8)
      if (type === 'IDAT') chunks.push(buffer.subarray(offset + 8, offset + 8 + length))
      offset += length + 12
    }
    return { width, height, pixels: inflateSync(Buffer.concat(chunks)) }
  })
}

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

test('generated install icons contain visible pixels at their advertised sizes', async () => {
  for (const [path, size] of [
    ['public/icon-180.png', 180],
    ['public/icon-192.png', 192],
    ['public/icon-512.png', 512],
    ['public/icon-maskable-512.png', 512],
  ]) {
    const icon = await readPng(path)
    assert.equal(icon.width, size)
    assert.equal(icon.height, size)
    const centerPixelAlpha = icon.pixels[1 + Math.floor(size / 2) * (size * 4 + 1) + Math.floor(size / 2) * 4 + 3]
    assert.ok(centerPixelAlpha > 0, `${path} should not be transparent`)
  }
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
  assert.match(worker, /icon-180\.png/)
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
