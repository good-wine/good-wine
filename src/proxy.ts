import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { env } from '@/lib/env'

const SITE_DOMAIN = 'www.goodwine.click'
const SITE_URL = `https://${SITE_DOMAIN}`

export function proxy(request: NextRequest) {
  const { nextUrl, headers } = request
  const host = headers.get('host') ?? ''
  const proto = headers.get('x-forwarded-proto') ?? 'http'
  const isHttps = proto === 'https'
  const isDevelopment = env().NODE_ENV === 'development'

  // Redirect canonico host + HTTPS (solo in produzione)
  if (!isDevelopment && (host !== SITE_DOMAIN || !isHttps)) {
    const target = `${SITE_URL}${nextUrl.pathname}${nextUrl.search}`
    return NextResponse.redirect(target, 308)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|robots.txt|sitemap.xml|icon.svg|opengraph-image.png).*)',
  ],
}
