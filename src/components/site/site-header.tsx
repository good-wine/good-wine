'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useCallback } from 'react'
import { ArrowUpRight, ChevronRight, Menu, X } from 'lucide-react'
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  cn,
} from '@buonvino/react'
import { site } from '@/config/site'
import { isProductionSite } from '@/lib/runtime'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'
import { ThemeToggle } from './theme-toggle'
import { LanguageSwitcher } from './language-switcher'

const navigation = [
  { href: '/servizi', labelKey: 'servizi', group: 'primary' },
  { href: '/portfolio', labelKey: 'portfolio', group: 'primary' },
  { href: '/chi-sono', labelKey: 'chi-sono', group: 'info' },
  { href: '/blog', labelKey: 'blog', group: 'info' },
  { href: '/contatti', labelKey: 'contatti', group: 'info' },
  { href: '/accedi', labelKey: 'area-clienti', group: 'action' },
] as const

const hiddenInProduction = new Set(['/servizi', '/contatti', '/accedi'])

export function SiteHeader() {
  const pathname = usePathname()
  const { locale, t } = useT()
  const production = isProductionSite()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const items = navigation.filter((item) => !production || !hiddenInProduction.has(item.href))

  const closeSheet = useCallback(() => setOpen(false), [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    closeSheet()
  }, [pathname, closeSheet])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSheet()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [closeSheet])

  const hrefFor = (href: string) => localizedPath(locale, href)
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300',
        scrolled
          ? 'border-border/60 bg-background/90 shadow-soft backdrop-blur-md supports-[backdrop-filter]:bg-background/80'
          : 'border-transparent bg-background/60 backdrop-blur-sm',
      )}
    >
      <div className="container-responsive flex h-16 items-center justify-between gap-4">
        {/* Logo + nome */}
        <Link
          href={hrefFor('/')}
          className="group flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-primary font-display text-sm font-bold text-primary-foreground shadow-sm shadow-primary/25 ring-1 ring-primary/20 transition-all duration-500 group-hover:scale-105 group-hover:ring-primary/30">
            <span
              className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10"
              aria-hidden
            />
            <span className="relative">{site.monogram}</span>
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate font-display text-sm font-semibold tracking-tight">
              {site.name}
            </span>
            <span className="truncate text-xs font-normal text-muted-foreground">{site.role}</span>
          </span>
          <span className="sr-only">{t('nav', 'torna-home')}</span>
        </Link>

        {/* Navigazione desktop */}
        <nav
          className="hidden items-center gap-0.5 lg:flex"
          aria-label={t('nav', 'navigazione-principale')}
        >
          {items.map((item) => {
            const href = hrefFor(item.href)
            const active = isActive(href)
            const isAction = item.group === 'action'
            return (
              <Link
                key={item.href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative inline-flex h-9 items-center px-3 text-sm font-medium whitespace-nowrap transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
                  isAction
                    ? 'rounded-lg bg-primary text-primary-foreground shadow-sm shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30'
                    : active
                      ? 'rounded-lg bg-primary/5 text-foreground'
                      : 'rounded-lg text-muted-foreground hover:bg-muted/30 hover:text-foreground',
                )}
              >
                {t('nav', item.labelKey)}
                <span
                  className={cn(
                    'absolute inset-x-0 -bottom-px h-px rounded-full bg-primary transition-all duration-300',
                    active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0',
                  )}
                  aria-hidden
                />
              </Link>
            )
          })}
        </nav>

        {/* Azioni destre */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Stato disponibilità */}
          <span className="hidden items-center gap-2 rounded-full border border-border/60 bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground xl:inline-flex">
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--color-emerald-500)]/40" />
              <span className="relative inline-flex size-2 rounded-full bg-[var(--color-emerald-500)]" />
            </span>
            {t('nav', 'disponibile')}
          </span>

          {!production && <LanguageSwitcher />}

          <ThemeToggle />

          {/* CTA account (in produzione le aree riservate sono nascoste) */}
          {!production && (
            <Button
              asChild
              size="sm"
              className="group touch-target hidden bg-primary text-primary-foreground shadow-sm shadow-primary/20 transition-all duration-300 hover:shadow-lg hover:shadow-primary/30 sm:inline-flex"
            >
              <Link href={hrefFor('/contatti')}>
                {t('nav', 'crea-account')}
                <ArrowUpRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </Button>
          )}

          {/* Menu mobile */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="touch-target lg:hidden"
                aria-label={open ? t('nav', 'chiudi-menu') : t('nav', 'apri-menu')}
                aria-expanded={open}
                aria-controls="mobile-menu"
              >
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              id="mobile-menu"
              className="glass-panel flex w-[88%] max-w-sm flex-col sm:max-w-[380px]"
            >
              {/* Testata mobile */}
              <SheetHeader className="border-b pb-6">
                <SheetTitle className="flex items-center gap-3">
                  <span className="relative grid size-10 place-items-center overflow-hidden rounded-xl bg-primary font-display text-sm font-bold text-primary-foreground shadow-sm">
                    <span
                      className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10"
                      aria-hidden
                    />
                    <span className="relative">{site.monogram}</span>
                  </span>
                  <span className="flex flex-col text-left leading-tight">
                    {site.name}
                    <span className="text-xs font-normal text-muted-foreground">
                      {site.role} · Freelance
                    </span>
                  </span>
                </SheetTitle>
                <SheetDescription className="sr-only">
                  {t('nav', 'menu-navigazione')}
                </SheetDescription>
              </SheetHeader>

              {/* Navigazione */}
              <nav
                aria-label={t('nav', 'navigazione-mobile')}
                className="flex-1 overflow-y-auto py-4"
              >
                <ul className="space-y-0.5">
                  {items.map((item, index) => {
                    const href = hrefFor(item.href)
                    const active = isActive(href)
                    const isAction = item.group === 'action'
                    return (
                      <li key={item.href}>
                        <SheetClose asChild>
                          <Link
                            href={href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-300',
                              isAction
                                ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                                : active
                                  ? 'border-l-2 border-primary bg-primary/10 pl-2.5 text-primary'
                                  : 'text-foreground/90 hover:bg-muted/40 hover:text-primary',
                            )}
                          >
                            <span className="font-mono text-[10px] tabular-nums text-muted-foreground/60 transition-colors group-hover:text-primary/50">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="flex-1 font-display text-base font-medium">
                              {t('nav', item.labelKey)}
                            </span>
                            {isAction ? (
                              <ArrowUpRight
                                className="size-4 text-muted-foreground/50 transition-colors group-hover:text-primary/40"
                                aria-hidden
                              />
                            ) : (
                              <ChevronRight
                                className="size-4 text-muted-foreground/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-primary/40"
                                aria-hidden
                              />
                            )}
                          </Link>
                        </SheetClose>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              {/* Azioni rapide e contatti */}
              <div className="space-y-4 border-t pt-5">
                <p className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="relative mt-1 flex size-2 shrink-0" aria-hidden>
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--color-emerald-500)]/40" />
                    <span className="relative inline-flex size-2 rounded-full bg-[var(--color-emerald-500)]" />
                  </span>
                  <span>
                    {t('nav', 'disponibile-progetti')} · {t('common', 'risposta-giorno')}
                  </span>
                </p>

                {!production && (
                  <div className="grid grid-cols-2 gap-2">
                    <SheetClose asChild>
                      <Button asChild variant="outline" className="w-full justify-between text-sm">
                        <Link href={`mailto:${site.email}`}>
                          {t('nav', 'scrivimi')}
                          <ArrowUpRight className="ml-1 size-3.5" aria-hidden />
                        </Link>
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button asChild variant="outline" className="w-full justify-between text-sm">
                        <Link href={hrefFor('/contatti')}>
                          {t('nav', 'contatti')}
                          <ArrowUpRight className="ml-1 size-3.5" aria-hidden />
                        </Link>
                      </Button>
                    </SheetClose>
                  </div>
                )}

                {!production && (
                  <SheetClose asChild>
                    <Button
                      asChild
                      className="w-full justify-between bg-primary text-primary-foreground shadow-sm shadow-primary/20 transition-all duration-300 hover:bg-primary/90"
                    >
                      <Link href={hrefFor('/contatti')}>
                        {t('nav', 'crea-account')}
                        <ArrowUpRight className="size-4" aria-hidden />
                      </Link>
                    </Button>
                  </SheetClose>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <a
                    href={`mailto:${site.email}`}
                    className="truncate text-sm text-muted-foreground hover:text-primary"
                  >
                    {site.email}
                  </a>
                  <ThemeToggle />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
