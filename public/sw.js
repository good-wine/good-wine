const CACHE_NAME = 'gb-v3'
const ASSETS = [
  '/',
  '/servizi',
  '/portfolio',
  '/chi-sono',
  '/contatti',
  '/blog',
  '/privacy',
  '/cookie-policy',
  '/note-legali',
  '/opengraph-image.png',
  '/icon.svg',
]

// Install: metti in cache gli asset principali
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)),
  )
})

// Attiva: rimuovi cache vecchie
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  )
})

// Fetch: strategia cache-first per asset statici, network-first per pagine HTML
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Solo richieste same-origin
  if (url.origin !== self.location.origin) return

  // Asset statici: cache-first
  if (
    request.destination === 'image' ||
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'font'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          return response
        })
      }),
    )
    return
  }

  // Pagine HTML e API: network-first con fallback cache
  event.respondWith(
    fetch(request)
      .then((response) => {
        const clone = response.clone()
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
        return response
      })
      .catch(() => caches.match(request)),
  )
})
