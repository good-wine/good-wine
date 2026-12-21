import type { Metadata } from 'next'
import Link from 'next/link'
import { Section } from '@buonvino/react'
import { getTranslations } from '@/i18n/getTranslations'
import { resolveLocale } from '@/i18n/routing'
import { buildPublicMetadata } from '@/lib/seo'
import { WideContainer as Container } from '@/components/site/wide-container'
import {
  hasPlaceholderPec,
  hasPlaceholderTaxCode,
  hasPlaceholderVat,
  hasPublicTaxCode,
  site,
} from '@/config/site'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal-notes' })
  const tLegal = await getTranslations({ locale, namespace: 'legal' })
  return buildPublicMetadata({
    title: tLegal('note-legali'),
    description: t('meta-description'),
    path: '/note-legali',
    locale: resolveLocale(locale),
  })
}

export default async function LegalNotesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal-notes' })
  const tLegal = await getTranslations({ locale, namespace: 'legal' })

  return (
    <Section spacing="lg">
      <Container className="max-w-3xl">
        <article className="prose-buonvino">
          <p className="eyebrow">{tLegal('note-legali')}</p>
          <h1>{t('title')}</h1>

          <h2>{t('h-owner')}</h2>
          <p>
            {t('owner-line', {
              name: site.legalName,
              role: site.role,
              address: site.address,
              postalCode: site.postalCode,
              city: site.city,
              country: site.country,
            })}
            <br />
            {t('tax-domicile', { fiscalAddress: site.fiscalAddress, country: site.country })}
            <br />
            {!hasPlaceholderVat() && t('vat-label', { number: site.vatNumber })}
            {!hasPlaceholderVat() && hasPublicTaxCode() && ' · '}
            {hasPublicTaxCode() && t('tax-code-label', { code: site.taxCode })}
            <br />
            <a href={`mailto:${site.email}`}>{t('email-label', { email: site.email })}</a>
            {!hasPlaceholderPec() && <> · {t('pec-label', { pec: site.pec })}</>}
            <br />
            {(hasPlaceholderVat() || hasPlaceholderTaxCode() || hasPlaceholderPec()) && (
              <em>{t('owner-placeholder')}</em>
            )}
          </p>

          <h2>{t('h-purpose')}</h2>
          <p>{t('purpose')}</p>

          <h2>{t('h-ip')}</h2>
          <p>{t('ip')}</p>

          <h2>{t('h-links')}</h2>
          <p>{t('links')}</p>

          <h2>{t('h-liability')}</h2>
          <p>{t('liability')}</p>

          <h2>{t('h-payments')}</h2>
          <p>{t('payments')}</p>

          <h2>{t('h-disputes')}</h2>
          <p>
            {t('disputes-before')}{' '}
            <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noreferrer noopener">
              ec.europa.eu/consumers/odr
            </a>
            {t('disputes-after')}
          </p>

          <h2>{t('h-law')}</h2>
          <p>{t('law')}</p>

          <p>
            {t('see-also-before')} <Link href={`/${locale}/privacy`}>{tLegal('privacy')}</Link>{' '}
            {t('see-also-and')}{' '}
            <Link href={`/${locale}/cookie-policy`}>{tLegal('cookie-policy')}</Link>.
          </p>

          <p className="text-sm text-muted-foreground">{t('last-update')}</p>
        </article>
      </Container>
    </Section>
  )
}
