import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { env } from '@/lib/env'

const SITE_DOMAIN = 'www.goodwine.click'
const SITE_URL = `https://${SITE_DOMAIN}`
const LOCALES = ['it', 'en'] as const
const DEFAULT_LOCALE = 'it'

export function proxy(request: NextRequest) {
  const { nextUrl, headers } = request
  const host = headers.get('host') ?? ''
  const proto = headers.get('x-forwarded-proto') ?? 'http'
  const isHttps = proto === 'https'
  const isDevelopment = env().NODE_ENV === 'development'
  const isVercelHost = host.endsWith('.vercel.app')

  // Redirect canonico host + HTTPS (solo in produzione, esclusi gli URL di deployment Vercel)
  if (!isDevelopment && !isVercelHost && (host !== SITE_DOMAIN || !isHttps)) {
    const target = `${SITE_URL}${nextUrl.pathname}${nextUrl.search}`
    return NextResponse.redirect(target, 308)
  }

  const { pathname } = nextUrl

  // Lascia passare API, asset interni e file con estensione
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next()
  }

  // Redirect alla lingua di default per richieste senza prefisso di locale
  const hasLocale = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  )
  if (!hasLocale) {
    const url = nextUrl.clone()
    url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`
    return NextResponse.redirect(url, 307)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|robots.txt|sitemap.xml|icon.svg|opengraph-image.png).*)',
  ],
}
