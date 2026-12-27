import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('inline view route serves files without forcing a download', async () => {
  const view = await readFile('src/app/api/materials/[id]/view/route.ts', 'utf8')
  assert.match(view, /content-disposition.*inline/i)
  assert.match(view, /createSignedUrl\(material\.file_path,\s*\d+\)/)
  assert.doesNotMatch(view, /createSignedUrl\([^)]*download:/)
  assert.match(view, /request\.headers\.get\("range"\)/)
  assert.match(view, /accept-ranges.*bytes/)
  assert.match(view, /authorizeMaterial\(id\)/)
})

test('authorization keeps verified files login-free and drafts restricted', async () => {
  const access = await readFile('src/lib/supabase/material-access.ts', 'utf8')
  assert.match(access, /material\.verified && !isOwnerOrAdmin/)
  assert.match(access, /status: 403/)
})

test('reader replaces snippet modal with full-file viewer and offline controls', async () => {
  const reader = await readFile('src/components/features/courses/material-reader.tsx', 'utf8')
  assert.match(reader, /pdfjs-dist/)
  assert.match(reader, /pdf\.worker\.min\.mjs/)
  assert.match(reader, /Page \{page\} of \{numPages\}/)
  assert.match(reader, /Save offline/)
  assert.match(reader, /Retry/)
  assert.match(reader, /mammoth\/mammoth\.browser/)
  assert.match(reader, /jszip/)

  const actions = await readFile('src/components/features/courses/material-card-actions.tsx', 'utf8')
  assert.match(actions, /Read online/)
  assert.match(actions, /Save offline/)
  assert.match(actions, /\/download/)

  const course = await readFile('src/components/features/courses/course-detail-screen.tsx', 'utf8')
  assert.doesNotMatch(course, /online \? 'Read online'/)
})

test('offline worker caches saved reader files and PDF worker asset', async () => {
  const worker = await readFile('public/study-worker.js', 'utf8')
  assert.match(worker, /pdf\.worker\.min\.mjs/)
  assert.match(worker, /futkit-materials-v1/)
  assert.ok(worker.includes('api\\/materials\\/'))
  assert.match(worker, /cache\.match\(cacheKey\)/)
})
