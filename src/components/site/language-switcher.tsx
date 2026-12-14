'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import { Globe } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@buonvino/react'
import { locales, defaultLocale, localizedPath, pathnames } from '@/i18n/routing'

type Locale = (typeof locales)[number]

export function LanguageSwitcher() {
  const pathname = usePathname()
  const router = useRouter()

  // Determina la locale corrente dal pathname
  const currentLocale = useMemo((): Locale => {
    const segments = pathname.split('/').filter(Boolean)
    if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
      return segments[0] as Locale
    }
    return defaultLocale
  }, [pathname])

  // Estrae il percorso senza il prefisso locale
  const pathWithoutLocale = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean)
    if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
      return '/' + segments.slice(1).join('/')
    }
    return pathname
  }, [pathname])

  // Mappa il percorso canonico per la generazione dell'URL
  const canonicalPath = useMemo(() => {
    // Normalizza il percorso rimuovendo trailing slash (eccetto root)
    const normalizedPath = pathWithoutLocale === '/' ? '/' : pathWithoutLocale.replace(/\/$/, '')

    // Trova la chiave canonica che corrisponde al percorso corrente
    for (const [canonical, localized] of Object.entries(pathnames)) {
      const paths = typeof localized === 'object' ? Object.values(localized) : [localized]
      // Verifica corrispondenza esatta o prefix per percorsi dinamici
      const matched = paths.some(p => {
        const normalizedP = p === '/' ? '/' : p.replace(/\/$/, '')
        if (normalizedPath === normalizedP) return true
        // Per percorsi dinamici (con [param]), verifica prefix
        if (normalizedP.includes('[') && normalizedPath.startsWith(normalizedP.replace(/\[.*?\]/g, '').replace(/\/$/, ''))) {
          return true
        }
        return false
      })
      if (matched) return canonical
    }
    // Fallback: usa il percorso normalizzato
    return normalizedPath
  }, [pathWithoutLocale])

  const switchLocale = useCallback((locale: Locale) => {
    const targetPath = localizedPath(locale, canonicalPath)
    router.push(targetPath)
  }, [canonicalPath, router])

  const localeLabels: Record<Locale, { label: string; flag: string }> = {
    it: { label: 'Italiano', flag: '🇮🇹' },
    en: { label: 'English', flag: '🇬🇧' },
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'touch-target relative h-9 w-9 rounded-lg',
            'hover:bg-accent',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'lg:hidden xl:inline-flex',
          )}
          aria-label="Cambia lingua"
          aria-expanded={false}
        >
          <span className="flex items-center gap-1.5">
            <Globe className="size-4" aria-hidden />
            <span className="hidden sm:inline">{localeLabels[currentLocale].flag}</span>
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {locales.map((locale) => (
          <DropdownMenuItem
            key={locale}
            onSelect={() => switchLocale(locale)}
            className={cn(
              'flex items-center gap-2',
              currentLocale === locale && 'bg-primary/10 text-primary',
            )}
          >
            <span className="text-lg">{localeLabels[locale].flag}</span>
            <span className="font-medium">{localeLabels[locale].label}</span>
            {currentLocale === locale && (
              <span className="ml-auto text-xs text-primary font-semibold">✓</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}