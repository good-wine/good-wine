import type { Metadata } from 'next'
import Link from 'next/link'
import { Section } from '@buonvino/react'
import { getTranslations } from '@/i18n/getTranslations'
import { resolveLocale } from '@/i18n/routing'
import { buildPublicMetadata } from '@/lib/seo'
import { WideContainer as Container } from '@/components/site/wide-container'
import { site } from '@/config/site'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal-cookie' })
  const tLegal = await getTranslations({ locale, namespace: 'legal' })
  return buildPublicMetadata({
    title: tLegal('cookie-policy'),
    description: t('meta-description'),
    path: '/cookie-policy',
    locale: resolveLocale(locale),
  })
}

export default async function CookiePolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal-cookie' })
  const tLegal = await getTranslations({ locale, namespace: 'legal' })

  return (
    <Section spacing="lg">
      <Container className="max-w-3xl">
        <article className="prose-buonvino">
          <p className="eyebrow">{tLegal('cookie-policy')}</p>
          <h1>{t('title')}</h1>
          <p>
            {t('intro-before')} <strong>{site.domain}</strong> {t('intro-after')}{' '}
            <Link href={`/${locale}/privacy`}>{tLegal('privacy')}</Link>.
          </p>

          <h2>{t('h-what')}</h2>
          <p>{t('what')}</p>

          <h2>{t('h-used')}</h2>
          <div className="max-w-full overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>{t('th-name')}</th>
                  <th>{t('th-type')}</th>
                  <th>{t('th-purpose')}</th>
                  <th>{t('th-duration')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>__Host-gb_session</code> / <code>gb_session</code>
                  </td>
                  <td>{t('row-session-type')}</td>
                  <td>{t('row-session-purpose')}</td>
                  <td>{t('row-session-duration')}</td>
                </tr>
                <tr>
                  <td>
                    <code>_buonvino_consent</code>
                  </td>
                  <td>{t('row-consent-type')}</td>
                  <td>{t('row-consent-purpose')}</td>
                  <td>{t('row-consent-duration')}</td>
                </tr>
                <tr>
                  <td>
                    <code>buonvino-theme</code>
                  </td>
                  <td>{t('row-theme-type')}</td>
                  <td>{t('row-theme-purpose')}</td>
                  <td>{t('row-theme-duration')}</td>
                </tr>
                <tr>
                  <td>{t('row-nexi-name')}</td>
                  <td>{t('row-nexi-type')}</td>
                  <td>{t('row-nexi-purpose')}</td>
                  <td>{t('row-nexi-duration')}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <em>{t('placeholder-note')}</em>
          </p>

          <h2>{t('h-consent')}</h2>
          <p>{t('consent')}</p>

          <h2>{t('h-disable')}</h2>
          <p>
            {t('disable')}{' '}
            <a
              href="https://support.google.com/chrome/answer/95647"
              target="_blank"
              rel="noreferrer noopener"
            >
              Chrome
            </a>
            ,{' '}
            <a
              href="https://support.mozilla.org/it/kb/Attivare%20e%20disattivare%20i%20cookie"
              target="_blank"
              rel="noreferrer noopener"
            >
              Firefox
            </a>
            ,{' '}
            <a
              href="https://support.apple.com/it-it/guide/safari/sfri11471/mac"
              target="_blank"
              rel="noreferrer noopener"
            >
              Safari
            </a>
            .
          </p>

          <h2>{t('h-contact')}</h2>
          <p>
            {t('contact-before')} <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>

          <p className="text-sm text-muted-foreground">{t('last-update')}</p>
        </article>
      </Container>
    </Section>
  )
}
