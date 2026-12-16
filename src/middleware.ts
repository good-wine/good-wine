import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const LOCALES = ['it', 'en'] as const
const DEFAULT_LOCALE = 'it'
const isProduction = process.env.NODE_ENV === 'production'

export function middleware(request: NextRequest) {
  const { nextUrl } = request
  const { pathname } = nextUrl

  // Lascia passare API, asset interni e file con estensione
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next()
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
    return NextResponse.rewrite(new URL('/it/pagina-inesistente', request.url))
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
