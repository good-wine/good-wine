'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { Globe } from 'lucide-react'
import { cn } from '@/lib/cn'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@buonvino/react'
import { locales, isLocale, type Locale } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

const localeLabels: Record<Locale, { label: string; flag: string }> = {
  it: { label: 'Italiano', flag: '🇮🇹' },
  en: { label: 'English', flag: '🇬🇧' },
}

export function LanguageSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const { locale: currentLocale, t } = useT()

  const switchLocale = useCallback(
    (locale: Locale) => {
      if (locale === currentLocale) return
      const segments = pathname.split('/').filter(Boolean)
      const rest = isLocale(segments[0]) ? segments.slice(1) : segments
      const search = typeof window !== 'undefined' ? window.location.search : ''
      const hash = typeof window !== 'undefined' ? window.location.hash : ''
      const target = `/${locale}${rest.length > 0 ? `/${rest.join('/')}` : ''}${search}${hash}`
      router.push(target)
    },
    [currentLocale, pathname, router],
  )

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
          )}
          aria-label={t('nav', 'cambia-lingua')}
        >
          <span className="flex items-center gap-1.5">
            <Globe className="size-4" aria-hidden />
            <span className="hidden sm:inline" aria-hidden>
              {localeLabels[currentLocale].flag}
            </span>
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
            <span className="text-lg" aria-hidden>
              {localeLabels[locale].flag}
            </span>
            <span className="font-medium">{localeLabels[locale].label}</span>
            {currentLocale === locale && (
              <span className="ml-auto text-xs font-semibold text-primary" aria-hidden>
                ✓
              </span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
