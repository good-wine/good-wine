export const locales = ['it', 'en'] as const
export const defaultLocale = 'it' as const

export type Locale = (typeof locales)[number]

export function isLocale(value: string | undefined | null): value is Locale {
  return Boolean(value && locales.includes(value as Locale))
}

export function localeFromPathname(pathname: string): Locale {
  const segment = pathname.split('/').filter(Boolean)[0]
  return isLocale(segment) ? segment : defaultLocale
}

export function resolveLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : defaultLocale
}

export function intlLocale(locale: Locale): string {
  return locale === 'en' ? 'en-US' : 'it-IT'
}

// Le route usano gli stessi slug per tutte le lingue (cartelle in src/app/[locale]).
export const pathnames = {
  '/': '/',
  '/servizi': '/servizi',
  '/servizi/[slug]': '/servizi/[slug]',
  '/portfolio': '/portfolio',
  '/portfolio/[slug]': '/portfolio/[slug]',
  '/chi-sono': '/chi-sono',
  '/blog': '/blog',
  '/blog/[slug]': '/blog/[slug]',
  '/contatti': '/contatti',
  '/accedi': '/accedi',
  '/password-dimenticata': '/password-dimenticata',
  '/privacy': '/privacy',
  '/cookie-policy': '/cookie-policy',
  '/note-legali': '/note-legali',
  '/pagina-inesistente': '/pagina-inesistente',
} as const

export type Pathname = keyof typeof pathnames

// Helper per costruire URL localizzate: localizedPath('en', '/portfolio') → '/en/portfolio'
export function localizedPath(locale: Locale, path: string): string {
  if (!path.startsWith('/')) return path
  if (path === '/') return `/${locale}`
  if (
    locales.some(
      (l) =>
        path === `/${l}` ||
        path.startsWith(`/${l}/`) ||
        path.startsWith(`/${l}?`) ||
        path.startsWith(`/${l}#`),
    )
  ) {
    return path
  }
  return `/${locale}${path}`
}

export function localizedUrl(locale: Locale, path: string, siteDomain: string): string {
  return `${siteDomain}${path === '/' ? `/${locale}` : `/${locale}${path}`}`
}
