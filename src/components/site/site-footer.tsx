'use client'

import Link from 'next/link'
import { GithubIcon, LinkedinIcon } from './brand-icons'
import { CookieSettingsButton } from './cookie-settings-button'
import { hasPlaceholderVat, site } from '@/config/site'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'
import { cn } from '@/lib/cn'

const linkClass =
  'inline-flex min-h-8 items-center gap-1.5 rounded-sm text-xs text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring 4xl:text-sm'

const legalLinks = [
  { href: '/privacy', labelKey: 'privacy' },
  { href: '/cookie-policy', labelKey: 'cookie' },
  { href: '/note-legali', labelKey: 'note-legali' },
] as const

const socialLinks = [
  { href: site.socials.github, labelKey: 'github', Icon: GithubIcon },
  { href: site.socials.linkedin, labelKey: 'linkedin', Icon: LinkedinIcon },
] as const

export function SiteFooter() {
  const { locale, t } = useT()
  const year = new Date().getFullYear()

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
              {t('footer', 'copyright', {
                year,
                legalName: site.legalName,
                vatNumber: !hasPlaceholderVat() ? site.vatNumber : '',
              })}
            </p>

            <nav
              aria-label={t('footer', 'legale')}
              className="flex flex-wrap gap-4 text-[0.625rem] text-muted-foreground 4xl:text-xs"
            >
              {legalLinks.map((link) => (
                <Link key={link.href} href={localizedPath(locale, link.href)} className={linkClass}>
                  {t('footer', link.labelKey)}
                </Link>
              ))}
              <CookieSettingsButton className={cn(linkClass, 'text-left')} />
            </nav>
          </div>

          {/* Destra: social (non duplicati altrove) */}
          <div className="flex items-center gap-2 sm:border-l sm:border-border/30 sm:pl-4">
            {socialLinks.map(({ href, labelKey, Icon }) => (
              <a
                key={labelKey}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={t('footer', labelKey)}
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
