import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from '@/i18n/getTranslations'
import Link from 'next/link'
import { Mail, MapPin, MessagesSquare, Phone, ShieldCheck, UserPlus } from 'lucide-react'
import { Card, CardContent, CardHeader, Section, StatusBadge } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { hasPlaceholderPhone, hasPlaceholderVat, site } from '@/config/site'
import { RegistrationForm } from '@/components/forms/registration-form'
import { resolveLocale } from '@/i18n/routing'
import { GithubIcon, LinkedinIcon } from '@/components/site/brand-icons'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { PageHero } from '@/components/marketing/page-hero'
import { isProductionSite } from '@/lib/runtime'
import { buildPublicMetadata } from '@/lib/seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contatti' })
  return buildPublicMetadata({
    title: t('meta-title'),
    description: t('meta-description'),
    path: '/contatti',
    locale: resolveLocale(locale),
    noindex: true,
  })
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  if (isProductionSite()) notFound()
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'contatti' })
  const tCommon = await getTranslations({ locale, namespace: 'common' })
  const tLegal = await getTranslations({ locale, namespace: 'legal' })
  return (
    <>
      <PageHero
        className="[&>[data-slot=container]]:py-6 [&>[data-slot=container]>div]:gap-8 sm:[&>[data-slot=container]]:py-16 lg:[&>[data-slot=container]]:py-20 lg:[&>[data-slot=container]>div]:gap-10"
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('desc')}
        breadcrumb={<Breadcrumb />}
        aside={
          <Card className="border-border/80 bg-card/90 shadow-soft">
            <CardHeader>
              <CardTitle level={2} className="flex items-center gap-2 text-2xl">
                <UserPlus className="size-4" aria-hidden />
                {t('registrazione')}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{t('registrazione-desc')}</p>
            </CardHeader>
            <CardContent>
              <RegistrationForm />
            </CardContent>
          </Card>
        }
      />

      <Section spacing="lg">
        <Container className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="space-y-4">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary text-primary-foreground text-sm font-medium">
                  <MapPin className="size-3.5" aria-hidden />
                </span>
                <div>
                  <CardTitle level={2} className="text-lg">
                    {t('motivazione')}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{t('motivazione-desc')}</p>
                </div>
              </CardHeader>
            </Card>

            <Card className="bg-muted/30">
              <CardHeader>
                <CardTitle level={2} className="flex items-center gap-2 text-lg">
                  <MessagesSquare className="size-4 text-primary" aria-hidden />
                  {t('dopo-la-registrazione')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="font-display text-xs font-semibold text-primary">01</span>
                    {t('passo-1-reg')}
                  </li>
                  <li className="flex gap-3">
                    <span className="font-display text-xs font-semibold text-primary">02</span>
                    {t('passo-2-reg')}
                  </li>
                  <li className="flex gap-3">
                    <span className="font-display text-xs font-semibold text-primary">03</span>
                    {t('passo-3-reg')}
                  </li>
                </ol>
              </CardContent>
            </Card>
          </div>

          <aside className="space-y-4">
            <Card className="border-primary/20 bg-card/80">
              <CardHeader className="gap-3">
                <StatusBadge
                  status="success"
                  label={tCommon('disponibilita')}
                  showDot
                  className="border-[var(--color-emerald-700)]/25 bg-[var(--color-emerald-600)]/10 text-emerald-900 dark:border-emerald-300/25 dark:bg-[var(--color-emerald-500)]/10 dark:text-[var(--color-emerald-500)]"
                />
                <CardTitle level={2} className="text-lg">
                  {t('riferimenti-professionali')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <a
                  href={`mailto:${site.email}`}
                  className="flex items-start gap-3 transition-colors hover:text-primary"
                >
                  <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="block font-semibold">{t('email')}</span>
                    {site.email}
                  </span>
                </a>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="block font-semibold">{t('sede')}</span>
                    {site.address}, {site.postalCode} {site.city} · {site.country}
                  </span>
                </div>
                {!hasPlaceholderPhone() && (
                  <a
                    href={`tel:${site.phone.replace(/\s/g, '')}`}
                    className="flex items-start gap-3 transition-colors hover:text-primary"
                  >
                    <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span>
                      <span className="block font-semibold">{t('telefono')}</span>
                      {site.phoneDisplay}
                    </span>
                  </a>
                )}
                {!hasPlaceholderVat() && (
                  <div className="flex items-start gap-3 border-t pt-4">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    <span>
                      <span className="block font-semibold">{t('dati-fiscali')}</span>
                      P. IVA {site.vatNumber}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 border-t pt-4">
                  <a
                    href={site.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub"
                    className="flex size-9 items-center justify-center rounded-lg border transition-colors hover:border-primary/30 hover:text-primary"
                  >
                    <GithubIcon className="size-4" />
                  </a>
                  <a
                    href={site.socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="flex size-9 items-center justify-center rounded-lg border transition-colors hover:border-primary/30 hover:text-primary"
                  >
                    <LinkedinIcon className="size-4" />
                  </a>
                  <span className="ml-1 text-xs text-muted-foreground">
                    {t('codice-aggiornamenti')}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-3 p-5 text-sm text-muted-foreground">
                <p className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    {t('privacy-nota')}{' '}
                    <Link
                      href={`/${locale}/privacy`}
                      className="text-primary underline underline-offset-4"
                    >
                      {tLegal('privacy')}
                    </Link>
                    .
                  </span>
                </p>
              </CardContent>
            </Card>
          </aside>
        </Container>
      </Section>
    </>
  )
}
