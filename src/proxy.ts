import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const LOCALES = ['it', 'en'] as const
const DEFAULT_LOCALE = 'it'
const isProduction = process.env.NODE_ENV === 'production'
const adSenseDomain = 'https://pagead2.googlesyndication.com'
const adSenseFrameDomains = [
  'https://googleads.g.doubleclick.net',
  'https://partner.googleadservices.com',
  'https://www.googletagservices.com',
]
const ahrefsDomain = 'https://analytics.ahrefs.com'
const umamiScriptDomain = 'https://cloud.umami.is'
const umamiApiDomain = 'https://gateway.umami.is'
const vercelAnalyticsDomain = 'https://va.vercel-scripts.com'

function contentSecurityPolicy(nonce: string): string {
  const isDevelopment = process.env.NODE_ENV === 'development'
  const styleSrc = isDevelopment
    ? "style-src 'self' 'unsafe-inline'"
    : `style-src 'self' 'nonce-${nonce}'`

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' ${adSenseDomain} ${ahrefsDomain} ${umamiScriptDomain} ${vercelAnalyticsDomain}${isDevelopment ? " 'unsafe-eval'" : ''}`,
    styleSrc,
    `connect-src 'self' ${adSenseDomain} ${ahrefsDomain} ${umamiApiDomain} ${vercelAnalyticsDomain}`,
    `frame-src 'self' ${adSenseFrameDomains.join(' ')}`,
    "img-src 'self' data: blob:",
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
  const nonce = Buffer.from(randomUUID()).toString('base64')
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
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|robots.txt|sitemap.xml|icon.svg|opengraph-image.png).*)',
  ],
}
