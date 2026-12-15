import Link from 'next/link'
import { ArrowLeft, CalendarCheck2, CreditCard, ShieldCheck, UserRound } from 'lucide-react'
import { site } from '@/config/site'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedPath, resolveLocale } from '@/i18n/routing'

const benefitKeys = ['layout-benefit-1', 'layout-benefit-2', 'layout-benefit-3'] as const
const benefitIcons = {
  'layout-benefit-1': CalendarCheck2,
  'layout-benefit-2': CreditCard,
  'layout-benefit-3': UserRound,
} as const

export default async function AuthLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'auth' })
  const tNav = await getTranslations({ locale, namespace: 'nav' })
  const homeHref = localizedPath(locale, '/')

  return (
    <main id="contenuto" className="relative min-h-dvh overflow-hidden bg-muted/30">
      <div className="hero-glow absolute inset-0 -z-10 opacity-70" aria-hidden />

      <div className="container-responsive grid min-h-dvh gap-8 py-6 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-12 lg:py-12">
        <aside className="relative hidden overflow-hidden rounded-3xl border border-primary/25 bg-primary p-8 text-primary-foreground shadow-[0_32px_64px_-32px_rgba(107,45,60,0.55)] lg:sticky lg:top-12 lg:flex lg:min-h-[calc(100dvh-6rem)] lg:flex-col lg:justify-between xl:p-10">
          <div className="noise absolute inset-0" aria-hidden />
          <div
            className="absolute -top-24 -right-24 size-72 rounded-full border border-primary-foreground/10"
            aria-hidden
          />
          <div
            className="absolute -bottom-32 -left-20 size-80 rounded-full border border-primary-foreground/10"
            aria-hidden
          />

          <div className="relative">
            <Link
              href={homeHref}
              className="inline-flex items-center gap-3 rounded-xl focus-visible:ring-3 focus-visible:ring-primary-foreground/40 focus-visible:outline-none"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-primary-foreground/10 font-display text-sm font-bold ring-1 ring-primary-foreground/20">
                {site.monogram}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display text-sm font-semibold">{site.name}</span>
                <span className="text-xs text-primary-foreground/80">
                  {site.role} · {t('freelance')}
                </span>
              </span>
            </Link>

            <div className="mt-14 space-y-4 xl:mt-20">
              <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-primary-foreground/90 uppercase">
                <span className="h-px w-6 bg-primary-foreground/40" aria-hidden />
                {t('layout-area')}
              </p>
              <h2 className="font-display max-w-md text-3xl font-bold tracking-tight text-balance xl:text-4xl">
                {t('layout-title')}
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-primary-foreground/85">
                {t('layout-desc')}
              </p>
            </div>

            <ul className="mt-8 space-y-3 text-sm">
              {benefitKeys.map((key) => {
                const Icon = benefitIcons[key]
                return (
                  <li key={key} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-primary-foreground/10 ring-1 ring-primary-foreground/15">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    <span className="text-primary-foreground/90">{t(key)}</span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="relative mt-10 border-t border-primary-foreground/15 pt-6">
            <p className="flex items-center gap-2 text-xs text-primary-foreground/85">
              <span className="relative flex size-2" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-300/50" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-300" />
              </span>
              {tNav('disponibile-progetti')}
            </p>
            <p className="mt-2 flex items-center gap-2 text-xs text-primary-foreground/85">
              <ShieldCheck className="size-3.5" aria-hidden />
              {t('layout-protected')}
            </p>
          </div>
        </aside>

        <div className="mx-auto flex w-full max-w-lg flex-col justify-center">
          <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
            <Link
              href={homeHref}
              className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span className="grid size-9 place-items-center rounded-lg bg-primary font-display text-xs font-bold text-primary-foreground">
                {site.monogram}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-display text-sm font-semibold">{site.name}</span>
                <span className="text-[11px] text-muted-foreground">{site.role}</span>
              </span>
            </Link>
            <Link
              href={homeHref}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              {t('torna-sito')}
            </Link>
          </div>

          <div className="mb-6 hidden lg:block">
            <Link
              href={homeHref}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              {t('torna-sito')}
            </Link>
          </div>

          {children}
        </div>
      </div>
    </main>
  )
}
