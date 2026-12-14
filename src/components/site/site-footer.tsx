import Link from 'next/link'
import { GithubIcon, LinkedinIcon } from './brand-icons'
import { CookieSettingsButton } from './cookie-settings-button'
import { hasPlaceholderVat, site } from '@/config/site'
import { cn } from '@/lib/cn'

const linkClass =
  'inline-flex min-h-8 items-center gap-1.5 rounded-sm text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 4xl:text-sm'

const legalLinks = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/cookie-policy', label: 'Cookie' },
  { href: '/note-legali', label: 'Note legali' },
]

const socialLinks = [
  { href: site.socials.github, label: 'GitHub', Icon: GithubIcon },
  { href: site.socials.linkedin, label: 'LinkedIn', Icon: LinkedinIcon },
]

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t bg-background">
      <div
        className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-border/40 to-transparent"
        aria-hidden
      />

      <div className="container-responsive py-10 sm:py-12 lg:py-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between 3xl:gap-10 4xl:py-0">
          {/* Sinistra: copyright + legali (non duplicati altrove) */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-6">
            <p className="text-[0.625rem] leading-relaxed text-muted-foreground 4xl:text-xs">
              © {new Date().getFullYear()} {site.legalName}.
              {!hasPlaceholderVat() && <> P. IVA {site.vatNumber}.</>}
              Tutti i diritti riservati.
            </p>

            <nav
              aria-label="Legale"
              className="flex flex-wrap gap-4 text-[0.625rem] text-muted-foreground 4xl:text-xs"
            >
              {legalLinks.map((link) => (
                <Link key={link.href} href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              ))}
              <CookieSettingsButton className={cn(linkClass, 'text-left')} />
            </nav>
          </div>

          {/* Destra: social (non duplicati altrove) */}
          <div className="flex items-center gap-2 sm:border-l sm:border-border/30 sm:pl-4">
            {socialLinks.map(({ href, label, Icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="grid size-8 place-items-center rounded-md border border-border/30 text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 4xl:size-9"
              >
                <Icon className="size-3.5 4xl:size-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
