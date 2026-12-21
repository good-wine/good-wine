import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { cookies } from 'next/headers'
import '../globals.css'
import { atkinson, lexend } from '@/app/fonts'
import { TProvider } from '@/i18n/TProvider'
import { getTranslations } from '@/i18n/getTranslations'
import { isLocale, type Locale } from '@/i18n/routing'
import { env } from '@/lib/env'
import { site, hasPlaceholderPhone, hasPlaceholderVat } from '@/config/site'
import { JsonLd, SkipToContent } from '@buonvino/react'
import { Providers } from '@/components/providers'
import { CookieConsent } from '@/components/site/cookie-consent'
import { GoogleAdSense } from '@/components/site/google-adsense'
import { ServiceWorkerRegistration } from '@/components/site/service-worker-registration'
import { Toaster } from '@/components/ui/toaster'
import { BackToTop } from '@/components/ui/back-to-top'
import { PageTransition } from '@/components/ui/page-transition'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const tHome = await getTranslations({ locale, namespace: 'home' })
  const description = tHome('meta-description')
  const title = `${site.name} — ${site.role}`
  const ogLocale = locale === 'en' ? 'en_US' : 'it_IT'

  return {
    metadataBase: new URL(site.domain),
    title: {
      default: title,
      template: `%s · ${site.name}`,
    },
    description,
    applicationName: site.name,
    authors: [{ name: site.name, url: site.domain }],
    creator: site.name,
    publisher: site.legalName,
    keywords: [...site.seo.keywords[locale]],
    category: 'technology',
    alternates: {
      languages: {
        it: `${site.domain}/it`,
        en: `${site.domain}/en`,
        'x-default': `${site.domain}/it`,
      },
    },
    openGraph: {
      type: 'website',
      locale: ogLocale,
      alternateLocale: [locale === 'en' ? 'it_IT' : 'en_US'],
      url: `${site.domain}/${locale}`,
      siteName: site.name,
      title,
      description,
      images: [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [site.ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml' },
        { url: '/favicon.ico' },
        { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    manifest: '/manifest.json',
      ...(env().NEXT_PUBLIC_ADSENSE_VERIFICATION
        ? { other: { 'google-site-verification': env().NEXT_PUBLIC_ADSENSE_VERIFICATION as string } }
        : {}),
  }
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

  const cookieStore = await cookies()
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
    logo: `${site.domain}${site.logo}`,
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
        <TProvider locale={validLocale}>
          <PageTransition>
            <Providers>
              <SkipToContent targetId="contenuto" label={tCommon('vai-al-contenuto')} />
              {children}
              <CookieConsent />
              <JsonLd id="person" data={personJsonLd} />
              <JsonLd id="website" data={websiteJsonLd} />
              <JsonLd id="organization" data={organizationJsonLd} />
              <JsonLd id="professionalService" data={professionalServiceJsonLd} />
              <ServiceWorkerRegistration />
              <Toaster />
              <BackToTop threshold={300} />
              {/* Google AdSense: sostituire lo slot con uno reale. Renderizza solo se NEXT_PUBLIC_ADSENSE_CLIENT_ID è impostato. */}
              <GoogleAdSense slot="sostituisci-con-il-tuo-slot-adsense" />
            </Providers>
          </PageTransition>
        </TProvider>
      </body>
    </html>
  )
}
