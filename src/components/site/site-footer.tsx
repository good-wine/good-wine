import Link from 'next/link'
import { ArrowUp, Mail, Pin } from 'lucide-react'
import { hasPlaceholderPhone, hasPlaceholderVat, hasPlaceholderPec, site } from '@/config/site'
import { GithubIcon, LinkedinIcon } from './brand-icons'
import { CookieSettingsButton } from './cookie-settings-button'
import { Button } from '@buonvino/react'
import { cn } from '@/lib/cn'

const linkClass =
  'inline-flex min-h-8 items-center gap-1.5 rounded-sm text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 4xl:text-sm'

const columns = [
  {
    title: 'Servizi',
    links: [
      { href: '/servizi', label: 'Tutti i servizi' },
      { href: '/portfolio', label: 'Portfolio' },
    ],
  },
  {
    title: 'Studio',
    links: [
      { href: '/chi-sono', label: 'Chi sono' },
      { href: '/chi-sono#competenze', label: 'Competenze' },
      { href: '/chi-sono#percorso', label: 'Percorso' },
      { href: '/blog', label: 'Blog' },
    ],
  },
]

const legalLinks = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/cookie-policy', label: 'Cookie' },
  { href: '/note-legali', label: 'Note legali' },
]

const headingClass =
  'mb-3 font-display text-[0.625rem] font-bold tracking-[0.18em] text-muted-foreground uppercase 4xl:text-xs'

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t bg-background">
      <div
        className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-border/40 to-transparent"
        aria-hidden
      />

      <div className="container-responsive">
        {/*
          Mobile/tablet: brand, azioni, navigazione in colonna.
          Widescreen (>=1920px): brand, colonne di link e azioni su un'unica riga.
        */}
        <div className="flex flex-col gap-8 py-10 sm:py-12 lg:py-16 3xl:flex-row 3xl:items-start 3xl:gap-10">
          {/* Brand */}
          <div className="order-1 min-w-0 max-w-md space-y-4 3xl:w-72 3xl:shrink-0 4xl:w-80">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary font-display text-xs font-bold text-primary-foreground shadow-sm shadow-primary/20 ring-1 ring-primary/20 transition-all duration-300 group-hover:scale-105 group-hover:ring-primary/30">
                <span
                  className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-black/10"
                  aria-hidden
                />
                <span className="relative">{site.monogram}</span>
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="font-display text-sm font-bold 4xl:text-base">{site.name}</span>
                <span className="text-[0.625rem] text-muted-foreground 4xl:text-xs">
                  {site.role}
                </span>
              </span>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground 4xl:text-sm">
              {site.tagline}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.625rem] text-muted-foreground 4xl:text-xs">
              <span className="relative flex size-2 shrink-0" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/40" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              <span className="font-medium text-foreground/80">{site.availability.label}</span>
              <span aria-hidden>·</span>
              <span>{site.availability.note}</span>
            </p>
          </div>

          {/* Azioni: sotto il brand fino a 1919px, a destra della navigazione da 1920px */}
          <div className="order-2 flex w-full flex-wrap items-center gap-2.5 sm:w-auto 3xl:order-3 3xl:flex-col 3xl:items-stretch">
            <a
              href={`mailto:${site.email}`}
              className="inline-flex min-h-10 w-full min-w-0 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2 text-xs font-medium text-foreground transition-all duration-300 hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 sm:w-auto 4xl:min-h-11 4xl:text-sm"
            >
              <Mail className="size-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate">{site.email}</span>
            </a>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-10 w-full sm:w-auto 4xl:h-11 4xl:text-sm"
            >
              <Link href="/contatti" className="justify-center">
                Preventivo
              </Link>
            </Button>
          </div>

          {/* Navigazione: a tutta larghezza sotto le azioni, al centro della riga da 1920px */}
          <div className="order-3 min-w-0 border-t border-border/30 pt-8 3xl:order-2 3xl:flex-1 3xl:border-t-0 3xl:pt-1">
            <div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
              {columns.map((column) => (
                <nav key={column.title} aria-label={column.title} className="min-w-0">
                  <h2 className={headingClass}>{column.title}</h2>
                  <ul className="space-y-1.5">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}

              <nav aria-label="Contatti" className="min-w-0">
                <h2 className={headingClass}>Contatti</h2>
                <ul className="space-y-1.5">
                  <li>
                    <a href={`mailto:${site.email}`} className={cn(linkClass, 'break-all')}>
                      <Mail className="size-3.5 shrink-0 text-primary" aria-hidden />
                      {site.email}
                    </a>
                  </li>
                  {!hasPlaceholderPec() && (
                    <li>
                      <a href={`mailto:${site.pec}`} className={cn(linkClass, 'break-all')}>
                        <Mail className="size-3.5 shrink-0 text-primary" aria-hidden />
                        {site.pec}
                      </a>
                    </li>
                  )}
                  {!hasPlaceholderPhone() && (
                    <li>
                      <a href={`tel:${site.phone.replace(/\s/g, '')}`} className={linkClass}>
                        <Pin className="size-3.5 shrink-0 text-primary" aria-hidden />
                        {site.phoneDisplay ?? site.phone}
                      </a>
                    </li>
                  )}
                </ul>
              </nav>

              <nav aria-label="Legale" className="min-w-0">
                <h2 className={headingClass}>Legale</h2>
                <ul className="space-y-1.5">
                  {legalLinks.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <CookieSettingsButton className={cn(linkClass, 'text-left')} />
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>

        {/* Barra inferiore */}
        <div className="border-t border-border/30 py-6 4xl:py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p className="text-[0.625rem] leading-relaxed text-muted-foreground 4xl:text-xs">
              © {new Date().getFullYear()} {site.legalName}.
              {!hasPlaceholderVat() && <> P. IVA {site.vatNumber}.</>} Tutti i diritti riservati.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:justify-end">
              <Link
                href="#top"
                className="inline-flex min-h-8 items-center gap-1 rounded-sm text-xs font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 4xl:text-sm"
              >
                Ritorno all’inizio
                <ArrowUp className="size-3 4xl:size-3.5" aria-hidden />
              </Link>
              <div className="flex items-center gap-2 sm:border-l sm:border-border/30 sm:pl-4">
                <a
                  href={site.socials.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="GitHub"
                  className="grid size-8 place-items-center rounded-md border border-border/30 text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 4xl:size-9"
                >
                  <GithubIcon className="size-3.5 4xl:size-4" />
                </a>
                <a
                  href={site.socials.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="LinkedIn"
                  className="grid size-8 place-items-center rounded-md border border-border/30 text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 4xl:size-9"
                >
                  <LinkedinIcon className="size-3.5 4xl:size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
