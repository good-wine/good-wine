import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedPath, resolveLocale } from '@/i18n/routing'
import { LogoMark } from '@/components/site/logo'
import { LogoutButton } from './logout-button'
import { PortalNavigation } from './portal-navigation'

export async function PortalShell({
  variant,
  userName,
  locale: rawLocale,
  children,
}: {
  variant: 'customer' | 'admin'
  userName: string
  locale: string
  children: React.ReactNode
}) {
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'portal' })
  const isAdmin = variant === 'admin'
  const root = isAdmin ? '/admin' : '/dashboard'

  return (
    <div className="min-h-dvh bg-gradient-mesh">
      <header className="sticky top-0 z-40 border-b border-border/60 glass-panel-adaptive">
        <div className="container-responsive flex min-h-16 items-center justify-between gap-4 py-3">
          <Link
            href={localizedPath(locale, root)}
            className="group flex items-center gap-3 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <LogoMark
              size="sm"
              className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
            />
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm font-semibold tracking-tight sm:text-base">
                {isAdmin ? t('pannello-admin') : t('area-personale')}
              </span>
              <span className="text-xs text-muted-foreground">
                {isAdmin ? t('gestione-sito') : t('saluto', { name: userName })}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={localizedPath(locale, '/')}
              aria-label={t('torna-sito')}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:px-3 hover-lift"
            >
              <ArrowLeft className="size-4" aria-hidden />
              <span className="hidden sm:inline">{t('torna-sito')}</span>
            </Link>
            <LogoutButton />
          </div>
        </div>

        <div className="container-responsive pb-2 sm:pb-3">
          <PortalNavigation variant={variant} />
        </div>
      </header>

      <main id="contenuto" className="container-responsive py-8 sm:py-10">
        {children}
      </main>
    </div>
  )
}
