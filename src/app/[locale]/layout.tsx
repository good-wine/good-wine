import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { cookies, headers } from 'next/headers'
import '../globals.css'
import { atkinson, lexend } from '@/app/fonts'
import { TProvider } from '@/i18n/TProvider'
import { getTranslations } from '@/i18n/getTranslations'
import { isLocale, type Locale } from '@/i18n/routing'
import { buildPublicMetadata } from '@/lib/seo'
import { site, hasPlaceholderPhone, hasPlaceholderVat } from '@/config/site'
import { SkipToContent } from '@buonvino/react'
import { Providers } from '@/components/providers'
import { CookieConsent } from '@/components/site/cookie-consent'
import { JsonLd } from '@/components/site/json-ld'
import { NonceProvider } from '@/components/site/nonce-provider'
import { GoogleAdSense } from '@/components/site/google-adsense'
import { ServiceWorkerRegistration } from '@/components/site/service-worker-registration'
import { Toaster } from '@/components/ui/toaster'
import { BackToTop } from '@/components/ui/back-to-top'
import { PageTransition } from '@/components/ui/page-transition'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { AhrefsAnalytics } from '@/components/site/ahrefs-analytics'
import { BotIdClient } from 'botid/client'
import { BOT_ID_PROTECTED_ROUTES } from '@/lib/botid'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return buildPublicMetadata({
    title: `${site.name} — ${site.role}`,
    description: site.description,
    path: `/${locale}`,
    locale,
  })
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF7F2' },
    { media: '(prefers-color-scheme: dark)', color: '#1A1918' },
  ],
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const validLocale: Locale = locale

  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()])
  const nonce = requestHeaders.get('x-nonce') ?? undefined
  const themeCookie = cookieStore.get('theme')?.value
  const isDarkFromCookie = themeCookie === 'dark'

  const tCommon = await getTranslations({ locale: validLocale, namespace: 'common' })
  const tHome = await getTranslations({ locale: validLocale, namespace: 'home' })
  const homeDescription = tHome('meta-description')
  const inLanguage = validLocale === 'en' ? 'en-US' : 'it-IT'

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${site.domain}/#person`,
    name: site.name,
    jobTitle: site.role,
    description: homeDescription,
    url: `${site.domain}/${validLocale}`,
    email: site.email,
    image: `${site.domain}${site.ogImage}`,
    ...(!hasPlaceholderPhone() ? { telephone: site.phone } : {}),
    ...(!hasPlaceholderVat() ? { taxID: site.vatNumber } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address,
      postalCode: site.postalCode,
      addressLocality: 'Cervia',
      addressRegion: 'RA',
      addressCountry: 'IT',
    },
    sameAs: [site.socials.github, site.socials.linkedin].filter(Boolean),
    knowsAbout: [
      'Full stack web development',
      'Next.js',
      'React',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'API',
      'Deploy',
    ],
  }

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.domain}/#website`,
    name: site.name,
    url: site.domain,
    description: homeDescription,
    inLanguage,
    publisher: { '@id': `${site.domain}/#person` },
  }

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: site.legalName,
    url: site.domain,
    logo: {
      '@type': 'ImageObject',
      url: `${site.domain}${site.logo}`,
      width: 512,
      height: 512,
      caption: site.name,
    },
    taxID: !hasPlaceholderVat() ? site.vatNumber : undefined,
    sameAs: [site.socials.github, site.socials.linkedin].filter(Boolean),
    email: site.email,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: site.phone || '',
      contactType: 'customer service',
      availableLanguage: ['Italian', 'English'],
    },
    ...(!hasPlaceholderPhone() ? { telephone: site.phone } : {}),
  }

  const professionalServiceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    description: homeDescription,
    url: `${site.domain}/${validLocale}`,
    provider: { '@id': `${site.domain}/#person` },
    areaServed: 'IT',
    availableLanguage: ['Italian', 'English'],
    serviceType: 'Software development, consulting, and digital solutions',
  }

  return (
    <html
      lang={validLocale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={isDarkFromCookie ? 'dark' : ''}
    >
      <body
        id="top"
        suppressHydrationWarning
        className={`
          min-h-dvh bg-background text-foreground
          ${atkinson.className} ${lexend.className}
        `}
      >
        {nonce ? (
          <script
            nonce={nonce}
            // react-style-singleton (react-remove-scroll-bar) legge __webpack_nonce__
            // per assegnare il nonce ai <style> iniettati a runtime (es. blocco scroll Sheet).
            dangerouslySetInnerHTML={{
              __html: `window.__webpack_nonce__=${JSON.stringify(nonce)}`,
            }}
          />
        ) : null}
        <BotIdClient protect={BOT_ID_PROTECTED_ROUTES} nonce={nonce} />
        <NonceProvider nonce={nonce}>
          <TProvider locale={validLocale}>
            <PageTransition>
              <Providers>
                <SkipToContent targetId="contenuto" label={tCommon('vai-al-contenuto')} />
                {children}
                <CookieConsent />
                <JsonLd id="person" data={personJsonLd} nonce={nonce} />
                <JsonLd id="website" data={websiteJsonLd} nonce={nonce} />
                <JsonLd id="organization" data={organizationJsonLd} nonce={nonce} />
                <JsonLd id="professionalService" data={professionalServiceJsonLd} nonce={nonce} />
                <ServiceWorkerRegistration />
                <Toaster />
                <BackToTop threshold={300} />
                {/* Google AdSense: script per Annunci automatici; l'unità manuale va aggiunta passando uno slot reale. Renderizza solo se NEXT_PUBLIC_ADSENSE_CLIENT_ID è impostato. */}
                <GoogleAdSense nonce={nonce} />
                {/* Vercel Web Analytics */}
                <Analytics />
                {/* Vercel Speed Insights */}
                <SpeedInsights />
                {/* Ahrefs Analytics */}
                <AhrefsAnalytics nonce={nonce} />
                {/* Umami Analytics */}
                <script
                  defer
                  src="https://cloud.umami.is/script.js"
                  data-website-id="fb7a5949-755a-4fe9-818a-c025cfeae748"
                  nonce={nonce}
                />
              </Providers>
            </PageTransition>
          </TProvider>
        </NonceProvider>
      </body>
    </html>
  )
}
