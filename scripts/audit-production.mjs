import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const base = process.env.AUDIT_BASE_URL ?? 'http://127.0.0.1:3200'
const baseOrigin = new URL(base).origin
const messages = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'src/messages/it.json'), 'utf8'),
)

function collectLeafKeys(obj, prefix = '', out = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string') out.push(prefix ? `${prefix}.${k}` : k)
    else if (v && typeof v === 'object') collectLeafKeys(v, prefix ? `${prefix}.${k}` : k, out)
  }
  return out
}
const leafKeys = [...new Set(collectLeafKeys(messages))]
  .map((p) => p.split('.').at(-1))
  .filter((k) => k.length >= 6 && k.includes('-'))

const hiddenPrefixes = [
  '/servizi',
  '/contatti',
  '/accedi',
  '/registrati',
  '/dashboard',
  '/admin',
  '/password-dimenticata',
  '/reimposta-password',
  '/verifica-email',
]
function isHiddenHref(href) {
  try {
    const u = new URL(href, base)
    if (u.origin !== baseOrigin) return false
    const p = u.pathname.replace(/^\/(it|en)(?=\/|$)/, '') || '/'
    return hiddenPrefixes.some((h) => p === h || p.startsWith(`${h}/`))
  } catch {
    return false
  }
}

const publicRoutes = [
  '/it',
  '/it/portfolio',
  '/it/portfolio/urlcleansebot',
  '/it/portfolio/nfc-remote-smartcard',
  '/it/portfolio/imperial-media-provenance',
  '/it/portfolio/kingdom-obscura-skin',
  '/it/chi-sono',
  '/it/blog',
  '/it/blog/come-scelgo-lo-stack',
  '/it/blog/web-accessibile-dal-primo-giorno',
  '/it/blog/sqlite-per-la-produzione',
  '/it/privacy',
  '/it/cookie-policy',
  '/it/note-legali',
  '/en',
  '/en/portfolio',
  '/en/portfolio/urlcleansebot',
  '/en/chi-sono',
  '/en/blog',
  '/en/blog/come-scelgo-lo-stack',
  '/en/privacy',
  '/en/cookie-policy',
  '/en/note-legali',
]
const notFoundRoutes = [
  '/it/servizi',
  '/en/servizi',
  '/it/servizi/chat-conoscitiva',
  '/en/servizi/chat-conoscitiva',
  '/it/contatti',
  '/en/contatti',
  '/it/registrati',
  '/en/registrati',
  '/it/pagina-inesistente',
  '/en/pagina-inesistente',
]

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await context.newPage()
const consoleErrors = []
const pageErrors = []
const failedRequests = []
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(`${page.url()} :: ${msg.text()}`)
})
page.on('pageerror', (err) => pageErrors.push(`${page.url()} :: ${err.message}`))
page.on('requestfailed', (req) =>
  failedRequests.push(`${req.url()} :: ${req.failure()?.errorText ?? 'failed'}`),
)

const problems = []

for (const route of publicRoutes) {
  const response = await page.goto(base + route, { waitUntil: 'networkidle' })
  const status = response?.status()
  if (status !== 200) problems.push(`${route}: status ${status}`)
  const locale = route.startsWith('/en') ? 'en' : 'it'

  const result = await page.evaluate(
    ({ locale, leafKeys, baseOrigin }) => {
      const anchors = [...document.querySelectorAll('a[href]')].map((a) => ({
        href: a.getAttribute('href'),
        text: (a.textContent ?? '').replace(/\s+/g, ' ').trim(),
      }))
      const text = document.body.innerText
      const rawKeys = leafKeys.filter((k) => new RegExp(`(^|\\s)${k}(\\s|$)`).test(text))
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null
      const alternates = Object.fromEntries(
        [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [
          l.getAttribute('hreflang'),
          l.getAttribute('href'),
        ]),
      )
      const lang = document.documentElement.lang
      const hasLangSwitcher =
        !!document.querySelector('[aria-label="Cambia lingua"],[aria-label="Change language"]')
      const bannedText = [
        'Area clienti',
        'Client area',
        'Creare il proprio account',
        'Create your account',
        'Crea il tuo account',
        'Create my account',
      ].filter((t) => text.includes(t))
      return {
        lang,
        h1Count: document.querySelectorAll('h1').length,
        contenutoCount: document.querySelectorAll('#contenuto').length,
        headerCount: document.querySelectorAll('header').length,
        footerCount: document.querySelectorAll('footer').length,
        anchors,
        rawKeys,
        canonical,
        alternates,
        hasLangSwitcher,
        bannedText,
        title: document.title,
        baseOrigin,
        htmlLangOk: document.documentElement.lang === locale,
      }
    },
    { locale, leafKeys, baseOrigin },
  )

  if (!result.lang || result.htmlLangOk === false)
    problems.push(`${route}: html lang ${result.lang} != ${locale}`)
  if (result.h1Count !== 1) problems.push(`${route}: h1 count ${result.h1Count}`)
  if (result.contenutoCount !== 1)
    problems.push(`${route}: #contenuto count ${result.contenutoCount}`)
  if (result.headerCount !== 1) problems.push(`${route}: header count ${result.headerCount}`)
  if (result.footerCount !== 1) problems.push(`${route}: footer count ${result.footerCount}`)
  if (!result.title) problems.push(`${route}: empty title`)
  if (result.hasLangSwitcher) problems.push(`${route}: language switcher visible in production`)
  if (result.bannedText.length)
    problems.push(`${route}: banned hidden UI text found: ${result.bannedText.join(', ')}`)
  if (result.rawKeys.length)
    problems.push(`${route}: possible raw keys: ${result.rawKeys.join(', ')}`)
  const hiddenAnchors = result.anchors.filter((a) => a.href && isHiddenHref(a.href))
  if (hiddenAnchors.length)
    problems.push(
      `${route}: hidden route links: ${hiddenAnchors.map((a) => `${a.href} (${a.text})`).join(' | ')}`,
    )
  if (!result.canonical) problems.push(`${route}: missing canonical`)
  for (const hl of ['it', 'en', 'x-default']) {
    if (!result.alternates[hl]) problems.push(`${route}: missing hreflang ${hl}`)
  }
  if (!result.alternates['x-default']?.includes('/it'))
    problems.push(`${route}: x-default not it (${result.alternates['x-default']})`)

  // Mobile overflow check
  await page.setViewportSize({ width: 320, height: 800 })
  const overflow = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  if (overflow.content > overflow.viewport)
    problems.push(`${route}: overflow at 320px (${overflow.content} > ${overflow.viewport})`)
  await page.setViewportSize({ width: 1280, height: 900 })
}

for (const route of notFoundRoutes) {
  const response = await page.goto(base + route, { waitUntil: 'networkidle' })
  const status = response?.status()
  if (status !== 404) problems.push(`${route}: expected 404, got ${status}`)
  const info = await page.evaluate(() => {
    const anchors = [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))
    const text = document.body.innerText
    return {
      h1: document.querySelector('h1')?.textContent?.trim() ?? '',
      text,
      anchors,
      contenuto: document.querySelectorAll('#contenuto').length,
    }
  })
  if (!/non esiste|doesn’t exist|doesn't exist/i.test(info.h1))
    problems.push(`${route}: 404 page heading unexpected: ${info.h1}`)
  if (info.contenuto !== 1) problems.push(`${route}: 404 page #contenuto count ${info.contenuto}`)
  const hidden = info.anchors.filter((h) => h && isHiddenHref(h))
  if (hidden.length) problems.push(`${route}: 404 page hidden links: ${hidden.join(', ')}`)
  if (!info.anchors.some((h) => h?.startsWith('mailto:')))
    problems.push(`${route}: 404 page missing mailto link`)
}

// Redirect and API checks via fetch
const rootRes = await fetch(base + '/', { redirect: 'manual' })
if (![307, 308].includes(rootRes.status))
  problems.push(`/: expected redirect, got ${rootRes.status}`)
const rootLocation = rootRes.headers.get('location')
if (!rootLocation || !/\/it$/.test(rootLocation))
  problems.push(`/: redirect location unexpected: ${rootLocation}`)
const healthRes = await fetch(base + '/api/health')
const healthJson = await healthRes.json().catch(() => null)
if (healthRes.status !== 200 || healthJson?.status !== 'ok')
  problems.push(`/api/health: ${healthRes.status} ${JSON.stringify(healthJson)}`)

const loginPost = await fetch(base + '/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: baseOrigin },
  body: JSON.stringify({ email: 'audit@example.com', password: 'WrongPassword123!' }),
})
const loginPostBody = await loginPost.json().catch(() => null)
if (loginPost.status === 403 && loginPostBody?.error?.code === 'CSRF')
  problems.push('/api/auth/login: same-origin POST rejected as CSRF in production')

const sitemapRes = await fetch(base + '/sitemap.xml')
const sitemapText = await sitemapRes.text()
if (sitemapRes.status !== 200) problems.push(`/sitemap.xml: status ${sitemapRes.status}`)
if (sitemapText.includes('/servizi') || sitemapText.includes('/contatti'))
  problems.push('sitemap still contains hidden /servizi or /contatti URLs')
if (!sitemapText.includes('/it/blog/come-scelgo-lo-stack'))
  problems.push('sitemap missing /it/blog post')
if (!sitemapText.includes('/en/blog/come-scelgo-lo-stack'))
  problems.push('sitemap missing /en/blog post')
if (!sitemapText.includes('x-default'))
  problems.push('sitemap missing x-default alternates')

const robotsRes = await fetch(base + '/robots.txt')
const robotsText = await robotsRes.text()
if (robotsRes.status !== 200) problems.push(`/robots.txt status ${robotsRes.status}`)
if (!robotsText.includes('/it/dashboard') || !robotsText.includes('/en/admin'))
  problems.push('robots.txt missing localized private route disallow rules')
if (!robotsText.includes('/sitemap.xml')) problems.push('robots.txt missing sitemap')

const manifestRes = await fetch(base + '/manifest.json')
const manifest = await manifestRes.json().catch(() => null)
if (manifestRes.status !== 200 || !manifest) {
  problems.push(`/manifest.json status ${manifestRes.status}`)
} else {
  const icons = Array.isArray(manifest.icons) ? manifest.icons : []
  const hasIcon = (size) =>
    icons.some((icon) => icon.sizes === size && icon.type === 'image/png')
  if (!hasIcon('192x192') || !hasIcon('512x512'))
    problems.push('manifest.json missing 192x192 or 512x512 PNG icons')
  for (const icon of icons) {
    if (!icon.src) continue
    const iconRes = await fetch(new URL(icon.src, baseOrigin))
    if (iconRes.status !== 200) problems.push(`manifest icon ${icon.src} status ${iconRes.status}`)
  }
}

// Auth routes sanity
const loginRes = await fetch(base + '/it/accedi', { redirect: 'manual' })
if (loginRes.status !== 200) problems.push(`/it/accedi status ${loginRes.status}`)
const loginHtml = await loginRes.text()
if (/\/it\/contatti/.test(loginHtml))
  problems.push('/it/accedi still links to /contatti in production')

// Service worker registration and cache hygiene
await page.goto(base + '/it', { waitUntil: 'networkidle' })
const swStatus = await page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return { supported: false }
  const registration = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((resolve) => setTimeout(() => resolve(null), 5000)),
  ])
  if (!registration) return { supported: true, ready: false }
  const keys = await caches.keys()
  const badEntries = []
  for (const key of keys) {
    const cache = await caches.open(key)
    for (const request of await cache.keys()) {
      const pathname = new URL(request.url).pathname
      if (
        pathname.startsWith('/api/') ||
        /\/(dashboard|admin|accedi|registrati|password-dimenticata|reimposta-password|verifica-email|pagamento)(\/|$)/.test(
          pathname.replace(/^\/(it|en)(?=\/|$)/, ''),
        )
      ) {
        badEntries.push(pathname)
      }
    }
  }
  return { supported: true, ready: true, keys, badEntries }
})
if (!swStatus.supported) {
  // Browser senza supporto: nessun problema.
} else if (!swStatus.ready) {
  problems.push('service worker not activated in production')
} else {
  if (!swStatus.keys.includes('gb-v4'))
    problems.push(`service worker cache missing gb-v4 (keys: ${swStatus.keys.join(', ')})`)
  if (swStatus.badEntries?.length)
    problems.push(`service worker cached private/API paths: ${swStatus.badEntries.join(', ')}`)
}

console.log('PUBLIC ROUTES CHECKED:', publicRoutes.length)
console.log('404 ROUTES CHECKED:', notFoundRoutes.length)
console.log('CONSOLE ERRORS:', consoleErrors.length)
consoleErrors.slice(0, 15).forEach((e) => console.log('  console:', e))
console.log('PAGE ERRORS:', pageErrors.length)
pageErrors.slice(0, 15).forEach((e) => console.log('  pageerror:', e))
console.log('FAILED REQUESTS:', failedRequests.length)
failedRequests.slice(0, 15).forEach((e) => console.log('  failed:', e))
console.log('PROBLEMS:', problems.length)
problems.forEach((p) => console.log('  -', p))

await browser.close()
process.exit(problems.length > 0 || pageErrors.length > 0 ? 1 : 0)
