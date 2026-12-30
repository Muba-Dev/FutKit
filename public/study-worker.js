// FUTKIT offline app shell; keep the worker URL stable for installed clients.
const scope = new URL(self.registration.scope)
const cacheName = `futkit-shell-v6:${scope.pathname}`
const materialCacheName = 'futkit-materials-v1'
const staticAssets = [
  'futkit.svg',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'pdf.worker.min.mjs',
].map(path => new URL(path, scope).href)
const isBuildAsset = url => url.origin === scope.origin &&
  (url.pathname.startsWith(`${scope.pathname}assets/`) || url.pathname.startsWith('/_next/static/'))

async function cacheShell(response) {
  const html = await response.clone().text()
  // The production entry bundles the CBT question bank and built-in note bodies.
  // Recently opened and explicitly saved notes are indexed by the app in localStorage.
  const assets = [...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)]
    .map(([, path]) => new URL(path, scope))
    .filter(isBuildAsset)
  if (!assets.length) throw new Error('App assets not found')
  const cache = await caches.open(cacheName)
  const urls = [...new Set([...assets.map(url => url.href), ...staticAssets])]
  const missing = (await Promise.all(urls.map(async url => await cache.match(url) ? null : url))).filter(Boolean)
  if (missing.length) await cache.addAll(missing)
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(scope.href, { cache: 'reload' })
    if (!response.ok) throw new Error('App shell unavailable')
    await cacheShell(response)
    await (await caches.open(cacheName)).put(scope.href, response.clone())
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => event.waitUntil((async () => {
  const cacheNames = await caches.keys()
  await Promise.all(cacheNames
    .filter(name => name.startsWith('futkit-shell-v') && name !== cacheName)
    .map(name => caches.delete(name)))
  await Promise.all([
    `futminna-study-shell-v1:${scope.pathname}`,
    `futkit-shell-v1:${scope.pathname}`,
  ].filter(name => name !== cacheName).map(name => caches.delete(name)))
  await caches.delete(`futkit-shell-v2:${scope.pathname}`)
  await caches.delete('futkit-materials-v1')
  await self.clients.claim()
})()))

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) {
          await cacheShell(response.clone()).catch(() => {})
          const cache = await caches.open(cacheName)
          await cache.put(request, response.clone()).catch(() => {})
        }
        return response
      } catch {
        const cache = await caches.open(cacheName)
        return await cache.match(request) ?? await cache.match(scope.href) ?? Response.error()
      }
    })())
  } else if (isBuildAsset(url) || staticAssets.includes(url.href) || url.pathname.startsWith(`${scope.pathname}pdf-cmaps/`)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      const saved = await cache.match(request)
      if (saved) return saved
      const response = await fetch(request)
      if (response.ok) await cache.put(request, response.clone()).catch(() => {})
      return response
    })())
  } else if (/^\/api\/materials\/[^/]+\/view$/.test(url.pathname)) {
    // Reader files are cached only when the student taps "Save offline".
    // On reconnect/network error, serve the full cached response for any request
    // (including Range requests from PDF.js).
    event.respondWith((async () => {
      const cacheKey = url.pathname
      const cache = await caches.open(materialCacheName)
      try {
        if (self.navigator.onLine) {
          const response = await fetch(request)
          if (response.ok && response.status === 200) await cache.put(cacheKey, response.clone()).catch(() => {})
          return response
        }
      } catch {
        // Fall through to the cached copy below.
      }
      return await cache.match(cacheKey) ?? Response.json({ error: 'Offline and this file has not been saved for offline reading.' }, { status: 503 })
    })())
  }
})
