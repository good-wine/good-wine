import { site } from '@/config/site'
import { localizedPath, type Locale } from './routing'

export function localizedAlternates(locale: Locale, path: string) {
  const suffix = path === '/' ? '' : path
  const absolute = (targetLocale: Locale) => `${site.domain}/${targetLocale}${suffix}`

  return {
    canonical: localizedPath(locale, path),
    languages: {
      it: absolute('it'),
      en: absolute('en'),
      'x-default': absolute('it'),
    },
  }
}

export function localizedUrl(locale: Locale, path: string): string {
  return `${site.domain}${localizedPath(locale, path)}`
}
