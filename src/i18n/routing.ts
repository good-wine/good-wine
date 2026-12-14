export const locales = ['it', 'en'] as const
export const defaultLocale = 'it' as const

export type Locale = (typeof locales)[number]

// Pathnames localizzati: chiave canonica → percorso per ogni lingua
export const pathnames = {
  '/': '/',
  '/servizi': {
    it: '/servizi',
    en: '/services',
  },
  '/servizi/[slug]': {
    it: '/servizi/[slug]',
    en: '/services/[slug]',
  },
  '/portfolio': {
    it: '/portfolio',
    en: '/portfolio',
  },
  '/portfolio/[slug]': {
    it: '/portfolio/[slug]',
    en: '/portfolio/[slug]',
  },
  '/chi-sono': {
    it: '/chi-sono',
    en: '/about',
  },
  '/blog': {
    it: '/blog',
    en: '/blog',
  },
  '/blog/[slug]': {
    it: '/blog/[slug]',
    en: '/blog/[slug]',
  },
  '/contatti': {
    it: '/contatti',
    en: '/contact',
  },
  '/accedi': {
    it: '/accedi',
    en: '/login',
  },
  '/password-dimenticata': {
    it: '/password-dimenticata',
    en: '/forgot-password',
  },
  '/privacy': {
    it: '/privacy',
    en: '/privacy',
  },
  '/cookie-policy': {
    it: '/cookie-policy',
    en: '/cookie-policy',
  },
  '/note-legali': {
    it: '/note-legali',
    en: '/legal',
  },
  '/pagina-inesistente': {
    it: '/pagina-inesistente',
    en: '/page-not-found',
  },
} satisfies Record<string, Record<Locale, string> | string>

// Helper per costruire URL localizzate
export function localizedPath(locale: Locale, path: string): string {
  const entry = (pathnames as Record<string, Record<Locale, string> | string>)[path]
  if (typeof entry === 'string') return entry
  return entry?.[locale] ?? path
}