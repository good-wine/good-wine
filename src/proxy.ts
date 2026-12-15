import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const LOCALES = ['it', 'en'] as const
const DEFAULT_LOCALE = 'it'

export function proxy(request: NextRequest) {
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
