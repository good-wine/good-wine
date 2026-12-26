'use client'

import Link from 'next/link'
import { ArrowUpRight, Clock3, MapPin } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from './brand-icons'
import { CookieSettingsButton } from './cookie-settings-button'
import { LogoMark } from './logo'
import { WideContainer as Container } from '@/components/site/wide-container'
import { hasPlaceholderVat, site } from '@/config/site'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

const footerLinkClass =
  'group inline-flex min-h-11 items-center gap-2 text-sm text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1d18b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#241017]'

const navigationLinks = [
  { href: '/portfolio', labelKey: 'portfolio' },
  { href: '/chi-sono', labelKey: 'chi-sono' },
  { href: '/blog', labelKey: 'blog' },
] as const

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
    <footer className="relative isolate overflow-hidden border-t border-white/10 bg-[#241017] text-[#fff8f0]">
      <div
        className="pointer-events-none absolute -top-48 right-[4%] size-[28rem] rounded-full border border-white/[0.06]"
        aria-hidden="true"
      >
        <span className="absolute inset-8 rounded-full border border-white/[0.05]" />
        <span className="absolute inset-20 rounded-full border border-white/[0.04]" />
      </div>

      <Container className="relative pt-12 pb-28 sm:pt-16 sm:pb-28 lg:py-16">
        <div className="grid gap-12 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 sm:col-span-2 lg:col-span-5">
            <Link
              href={localizedPath(locale, '/')}
              className="group inline-flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1d18b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#241017]"
            >
              <LogoMark
                tone="on-dark"
                size="lg"
                className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-rotate-3"
              />
              <span className="flex flex-col leading-tight">
                <span className="font-display text-base font-semibold tracking-tight">
                  {site.name}
                </span>
                <span className="mt-1 text-xs text-white/60">{site.role}</span>
              </span>
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-white/70">{t('footer', 'intro')}</p>

            <div className="flex items-center gap-2">
              {socialLinks.map(({ href, labelKey, Icon }) => (
                <a
                  key={labelKey}
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={t('footer', labelKey)}
                  className="grid size-11 place-items-center rounded-lg border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1d18b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#241017]"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <nav
            aria-label={t('footer', 'navigazione')}
            className="space-y-4 lg:col-span-3 lg:col-start-6"
          >
            <h2 className="text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">
              {t('footer', 'esplora')}
            </h2>
            <ul className="space-y-1">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <Link href={localizedPath(locale, link.href)} className={footerLinkClass}>
                    {t('nav', link.labelKey)}
                    <ArrowUpRight
                      className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-4 lg:col-span-4 lg:col-start-9">
            <h2 className="text-xs font-semibold tracking-[0.16em] text-white/50 uppercase">
              {t('footer', 'contatto')}
            </h2>

            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1.5 text-xs font-medium text-white/90">
              <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
              {t('common', 'disponibilita')}
            </span>

            <a
              href={`mailto:${site.email}`}
              className="group flex min-h-16 items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 transition-colors hover:border-white/30 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1d18b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#241017]"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-white/60">{t('footer', 'scrivimi')}</span>
                <span className="block break-all text-sm font-semibold text-white">
                  {site.email}
                </span>
              </span>
              <ArrowUpRight
                className="size-4 shrink-0 text-white/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                aria-hidden="true"
              />
            </a>

            <div className="grid gap-3 text-sm text-white/70">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#e5bd72]" aria-hidden="true" />
                {t('footer', 'luogo')}
              </p>
              <p className="flex items-start gap-2.5">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-[#e5bd72]" aria-hidden="true" />
                {t('common', 'risposta-giorno')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="leading-relaxed text-white/55">
            {t('footer', hasPlaceholderVat() ? 'copyright-plain' : 'copyright', {
              year,
              legalName: site.legalName,
              vatNumber: !hasPlaceholderVat() ? site.vatNumber : '',
            })}
          </p>

          <nav
            aria-label={t('footer', 'legale')}
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
          >
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={localizedPath(locale, link.href)}
                className="inline-flex min-h-11 items-center rounded-sm text-white/60 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1d18b]"
              >
                {t('footer', link.labelKey)}
              </Link>
            ))}
            <CookieSettingsButton className="min-h-11 text-white/60 hover:text-white focus-visible:ring-offset-[#241017]" />
          </nav>
        </div>
      </Container>
    </footer>
  )
}
