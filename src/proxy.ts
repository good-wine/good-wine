import { randomBytes } from 'node:crypto'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const LOCALES = ['it', 'en'] as const
const DEFAULT_LOCALE = 'it'
const isProduction = process.env.NODE_ENV === 'production'
const adSenseDomain = 'https://pagead2.googlesyndication.com'
const adSenseScriptDomains = [
  adSenseDomain,
  'https://tpc.googlesyndication.com',
  'https://*.adtrafficquality.google',
  'https://fundingchoicesmessages.google.com',
  'https://googleads.g.doubleclick.net',
]
const adSenseFrameDomains = [
  adSenseDomain,
  'https://tpc.googlesyndication.com',
  'https://*.adtrafficquality.google',
  'https://fundingchoicesmessages.google.com',
  'https://googleads.g.doubleclick.net',
  'https://partner.googleadservices.com',
  'https://www.googletagservices.com',
  'https://www.google.com',
]
const adSenseConnectDomains = [
  adSenseDomain,
  'https://*.googlesyndication.com',
  'https://*.adtrafficquality.google',
  'https://fundingchoicesmessages.google.com',
  'https://googleads.g.doubleclick.net',
]
const adSenseImageDomains = ['https://*.googlesyndication.com', 'https://*.adtrafficquality.google']
const ahrefsDomain = 'https://analytics.ahrefs.com'
const umamiScriptDomain = 'https://cloud.umami.is'
const umamiApiDomain = 'https://gateway.umami.is'
const vercelAnalyticsDomain = 'https://va.vercel-scripts.com'

// Hash dei fogli di stile inline iniettati a runtime da librerie di terze parti:
// - vuoto: <style> creato da Sonner/Vaul prima di riempire il textContent
// - Sonner 2.0.8 (toast)
// - Vaul 1.1.2 (drawer/sheet)
// Le CSP con solo nonce non autorizzano i tag <style> creati via DOM da queste
// librerie; gli hash mantengono la policy strict senza 'unsafe-inline'.
const thirdPartyStyleHashes = [
  "'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU='",
  "'sha256-StEaX+se6YS7pqjzrzMIA0KaX9zF/8zAhvQXZAe5epY='",
  "'sha256-YIjArHm2rkb5J7hX9lUM1bnQ3Kp61MTfluMGkuyKwDw='",
]

function contentSecurityPolicy(nonce: string): string {
  const isDevelopment = process.env.NODE_ENV === 'development'
  const styleSrc = isDevelopment
    ? "style-src 'self' 'unsafe-inline'"
    : `style-src 'self' 'nonce-${nonce}' ${thirdPartyStyleHashes.join(' ')}`
  // AdSense imposta via setAttribute lo stile (dimensioni variabili) degli iframe
  // pubblicitari: senza 'unsafe-inline' per i soli attributi style il rendering
  // degli annunci viene bloccato. I tag <style> restano vincolati da nonce/hash.
  const styleSrcAttr = "style-src-attr 'unsafe-inline'"

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' ${adSenseScriptDomains.join(' ')} ${ahrefsDomain} ${umamiScriptDomain} ${vercelAnalyticsDomain}${isDevelopment ? " 'unsafe-eval'" : ''}`,
    styleSrc,
    styleSrcAttr,
    `connect-src 'self' ${adSenseConnectDomains.join(' ')} ${ahrefsDomain} ${umamiApiDomain} ${vercelAnalyticsDomain}`,
    `frame-src 'self' ${adSenseFrameDomains.join(' ')}`,
    `img-src 'self' data: blob: ${adSenseImageDomains.join(' ')}`,
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ')
}

export function proxy(request: NextRequest) {
  const { nextUrl } = request
  const { pathname } = nextUrl
  const nonce = randomBytes(16).toString('base64')
  const csp = contentSecurityPolicy(nonce)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)
  const next = () => {
    const response = NextResponse.next({ request: { headers: requestHeaders } })
    response.headers.set('Content-Security-Policy', csp)
    return response
  }

  // Lascia passare API, asset interni e file con estensione
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return next()
  }

  // In produzione blocca le rotte servizi e contatti (nascoste al pubblico)
  // Gestisce sia /servizi/ che /it/servizi/ e /en/servizi/
  const isHiddenRoute = LOCALES.some(
    (locale) =>
      pathname === `/${locale}/servizi` ||
      pathname.startsWith(`/${locale}/servizi/`) ||
      pathname === `/${locale}/contatti` ||
      pathname.startsWith(`/${locale}/contatti/`),
  )
  if (isProduction && isHiddenRoute) {
    const response = NextResponse.rewrite(new URL('/it/pagina-inesistente', request.url), {
      request: { headers: requestHeaders },
    })
    response.headers.set('Content-Security-Policy', csp)
    return response
  }

  // Redirect alla lingua di default per richieste senza prefisso di locale
  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  )
  if (!hasLocale) {
    const url = nextUrl.clone()
    url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`
    const response = NextResponse.redirect(url, 307)
    response.headers.set('Content-Security-Policy', csp)
    return response
  }

  return next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|favicon.svg|manifest.json|sw.js|robots.txt|sitemap.xml|logo.svg|icon.svg|opengraph-image.png).*)',
  ],
}
