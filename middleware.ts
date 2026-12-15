import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const locales = ['it', 'en'] as const
const defaultLocale = 'it' as const

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Skip if the path already has a locale prefix
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  // Allow static files and API routes to pass through
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/fonts/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/images/') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|webp|avif|css|js|woff2?|ttf|eot)$/)
  ) {
    return NextResponse.next()
  }

  if (pathnameHasLocale) return NextResponse.next()

  // Redirect to the default locale
  const locale = defaultLocale
  const newUrl = new URL(`/${locale}${pathname}`, request.url)
  return NextResponse.redirect(newUrl)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - fonts (font files)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|fonts|public|.*\\..*).*)',
  ],
}
