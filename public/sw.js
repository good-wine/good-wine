const CACHE_NAME = 'gb-v8'

const STATIC_ASSETS = [
  '/manifest.json',
  '/logo.svg',
  '/icon.svg',
  '/favicon.svg',
  '/favicon.ico',
  '/opengraph-image.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-192.png',
  '/icons/maskable-512.png',
  '/icons/apple-touch-icon.png',
]

const PRECACHE_PAGES = [
  '/it',
  '/en',
  '/it/portfolio',
  '/en/portfolio',
  '/it/blog',
  '/en/blog',
  '/it/chi-sono',
  '/en/chi-sono',
]

const PRIVATE_PREFIXES = [
  'dashboard',
  'admin',
  'accedi',
  'registrati',
  'password-dimenticata',
  'reimposta-password',
  'verifica-email',
  'pagamento',
]

function isPrivatePath(pathname) {
  const withoutLocale = pathname.replace(/^\/(it|en)(?=\/|$)/, '') || '/'
  return PRIVATE_PREFIXES.some(
    (prefix) => withoutLocale === `/${prefix}` || withoutLocale.startsWith(`/${prefix}/`),
  )
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/fonts/') ||
    pathname.startsWith('/icons/') ||
    STATIC_ASSETS.includes(pathname) ||
    /\.(?:css|js|woff2?|png|jpe?g|webp|avif|svg|ico)$/i.test(pathname)
  )
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME)
      await Promise.allSettled(
        [...STATIC_ASSETS, ...PRECACHE_PAGES].map(async (url) => {
          try {
            const response = await fetch(url, { cache: 'reload' })
            if (response.ok && response.type === 'basic') {
              await cache.put(url, response)
            }
          } catch {
            // Un asset non disponibile non deve bloccare l'installazione.
          }
        }),
      )
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // API, service worker, HMR e richieste dati Next.js non vanno mai in cache.
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/_next/webpack-hmr') ||
    url.pathname === '/sw.js' ||
    request.headers.get('RSC') === '1' ||
    request.headers.has('Next-Router-Prefetch') ||
    request.headers.has('Next-Router-State-Tree')
  ) {
    return
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response.ok && response.type === 'basic') {
            const clone = response.clone()
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          }
          return response
        })
      }),
    )
    return
  }

  if (request.mode === 'navigate') {
    if (isPrivatePath(url.pathname)) return

    event.respondWith(
      fetch(request)
        .then((response) => {
          if (
            response.ok &&
            response.type === 'basic' &&
            (response.headers.get('content-type') ?? '').includes('text/html')
          ) {
            const clone = response.clone()
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          }
          return response
        })
        .catch(async () => {
          const cached = await caches.match(request)
          if (cached) return cached
          const fallback = await caches.match(
            url.pathname === '/en' || url.pathname.startsWith('/en/') ? '/en' : '/it',
          )
          if (fallback) return fallback
          return new Response('Offline', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          })
        }),
    )
  }
})
