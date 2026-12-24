// FUTKIT offline app shell; keep the worker URL stable for installed clients.
const scope = new URL(self.registration.scope)
const cacheName = `futkit-shell-v3:${scope.pathname}`
const staticAssets = ['futkit.svg','manifest.webmanifest'].map(path => new URL(path, scope).href)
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
  await cache.put(scope.href, response)
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(scope.href, { cache: 'reload' })
    if (!response.ok) throw new Error('App shell unavailable')
    await cacheShell(response)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => event.waitUntil((async () => {
  await caches.delete(`futminna-study-shell-v1:${scope.pathname}`)
  await caches.delete(`futkit-shell-v1:${scope.pathname}`)
  await self.clients.claim()
})()))

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return
  if (request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === `${scope.pathname}index.html`)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) await cacheShell(response.clone()).catch(() => {})
        return response
      } catch {
        return (await (await caches.open(cacheName)).match(scope.href)) ?? Response.error()
      }
    })())
  } else if (isBuildAsset(url) || staticAssets.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName)
      const saved = await cache.match(request)
      if (saved) return saved
      const response = await fetch(request)
      if (response.ok && isBuildAsset(url)) await cache.put(request, response.clone()).catch(() => {})
      return response
    })())
  }
})
