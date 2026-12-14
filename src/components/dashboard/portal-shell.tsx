import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { site } from '@/config/site'
import { LogoutButton } from './logout-button'
import { PortalNavigation } from './portal-navigation'

export function PortalShell({
  variant,
  userName,
  children,
}: {
  variant: 'customer' | 'admin'
  userName: string
  children: React.ReactNode
}) {
  const isAdmin = variant === 'admin'
  const root = isAdmin ? '/admin' : '/dashboard'

  return (
    <div className="min-h-dvh bg-gradient-mesh">
      <header className="sticky top-0 z-40 border-b border-border/60 glass-panel-adaptive">
        <div className="container-responsive flex min-h-16 items-center justify-between gap-4 py-3">
          <Link
            href={root}
            className="group flex items-center gap-3 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span className="relative grid size-10 place-items-center overflow-hidden rounded-xl bg-primary font-display text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 ring-1 ring-primary/20 transition-all duration-500 group-hover:scale-105 group-hover:ring-primary/30">
              <span
                className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10"
                aria-hidden
              />
              <span className="relative">{site.monogram}</span>
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm font-semibold tracking-tight sm:text-base">
                {isAdmin ? 'Pannello admin' : 'Area personale'}
              </span>
              <span className="text-xs text-muted-foreground">
                {isAdmin ? 'Gestione del sito' : `Ciao, ${userName}`}
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              aria-label="Torna al sito"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:px-3 hover-lift"
            >
              <ArrowLeft className="size-4" aria-hidden />
              <span className="hidden sm:inline">Torna al sito</span>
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
