import type { Metadata } from 'next'
import Link from 'next/link'
import { Section } from '@buonvino/react'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedAlternates } from '@/i18n/seo'
import { resolveLocale } from '@/i18n/routing'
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
  const t = await getTranslations({ locale, namespace: 'legal-privacy' })
  const tLegal = await getTranslations({ locale, namespace: 'legal' })
  return {
    title: tLegal('privacy'),
    description: t('meta-description'),
    alternates: localizedAlternates(resolveLocale(locale), '/privacy'),
    robots: { index: true, follow: true },
  }
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal-privacy' })
  const tLegal = await getTranslations({ locale, namespace: 'legal' })

  return (
    <Section spacing="lg">
      <Container className="max-w-3xl">
        <article className="prose-buonvino">
          <p className="eyebrow">{tLegal('privacy')}</p>
          <h1>{t('title')}</h1>
          <p>{t('intro', { domain: site.domain })}</p>

          <h2>{t('h-owner')}</h2>
          <p>
            {t('owner-line', {
              name: site.legalName,
              address: site.address,
              postalCode: site.postalCode,
              city: site.city,
              fiscalAddress: site.fiscalAddress,
              country: site.country,
            })}{' '}
            {!hasPlaceholderVat() && <>— {t('vat-label', { number: site.vatNumber })} </>}
            {hasPublicTaxCode() && <>— {t('tax-code-label', { code: site.taxCode })} </>}
            {'— '}
            <a href={`mailto:${site.email}`}>{t('email-label', { email: site.email })}</a>
            {!hasPlaceholderPec() && <> — {t('pec-label', { pec: site.pec })}</>}.
          </p>
          {(hasPlaceholderVat() || hasPlaceholderTaxCode() || hasPlaceholderPec()) && (
            <p>
              <em>{t('placeholder-note')}</em>
            </p>
          )}

          <h2>{t('h-data')}</h2>
          <ul>
            <li>
              <strong>{t('data-account-strong')}</strong> {t('data-account')}
            </li>
            <li>
              <strong>{t('data-company-strong')}</strong> {t('data-company')}
            </li>
            <li>
              <strong>{t('data-booking-strong')}</strong> {t('data-booking')}
            </li>
            <li>
              <strong>{t('data-contact-strong')}</strong> {t('data-contact')}
            </li>
            <li>
              <strong>{t('data-technical-strong')}</strong> {t('data-technical')}
            </li>
          </ul>

          <h2>{t('h-purposes')}</h2>
          <ul>
            <li>
              <strong>{t('purpose-contract-strong')}</strong> {t('purpose-contract')}
            </li>
            <li>
              <strong>{t('purpose-legal-strong')}</strong> {t('purpose-legal')}
            </li>
            <li>
              <strong>{t('purpose-consent-strong')}</strong> {t('purpose-consent')}
            </li>
            <li>
              <strong>{t('purpose-legitimate-strong')}</strong> {t('purpose-legitimate')}
            </li>
          </ul>

          <h2>{t('h-payments')}</h2>
          <p>{t('payments-text')}</p>

          <h2>{t('h-recipients')}</h2>
          <p>{t('recipients')}</p>
          <p>{t('recipients-note')}</p>

          <h2>{t('h-retention')}</h2>
          <ul>
            <li>{t('retention-account')}</li>
            <li>{t('retention-bookings')}</li>
            <li>{t('retention-messages')}</li>
            <li>{t('retention-logs')}</li>
            <li>{t('retention-tokens')}</li>
          </ul>

          <h2>{t('h-rights')}</h2>
          <p>
            {t('rights-before')} <a href={`mailto:${site.email}`}>{site.email}</a>.{' '}
            {t('rights-after')}
            <a href="https://www.garanteprivacy.it" target="_blank" rel="noreferrer noopener">
              garanteprivacy.it
            </a>
            {t('rights-after-link')}
          </p>

          <h2>{t('h-cookies')}</h2>
          <p>
            {t('cookies-before')}{' '}
            <Link href={`/${locale}/cookie-policy`}>{tLegal('cookie-policy')}</Link>.
          </p>

          <h2>{t('h-changes')}</h2>
          <p>{t('changes')}</p>

          <p className="text-sm text-muted-foreground">{t('last-update')}</p>
        </article>
      </Container>
    </Section>
  )
}
