import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { TProvider } from '@/i18n/TProvider'
import type { Locale } from '@/i18n/messages'
import { getTranslations } from '@/i18n/getTranslations'
import { locales, defaultLocale, pathnames } from '@/i18n/routing'
import { site } from '@/config/site'
import { hasPlaceholderPhone, hasPlaceholderVat } from '@/config/site'
import { JsonLd } from '@buonvino/react'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!locales.includes(locale as Locale)) notFound()
  const t = await getTranslations({ locale, namespace: 'common' })

  const ogLocale = locale === 'en' ? 'en_US' : 'it_IT'
  const altLocales = locales.filter((l) => l !== locale)

  // Build hreflang alternates
  const currentPath = pathnames['/']
  const alternates = locales.reduce((acc, l) => {
    const path = pathnames['/']
    acc[l] = `${site.domain}/${l}${path}`
    return acc
  }, {} as Record<string, string>)

  return {
    title: t('home'),
    description: site.description,
    alternates: {
      canonical: `${site.domain}/${locale}`,
      languages: alternates,
    },
    openGraph: {
      type: 'website',
      locale: ogLocale,
      url: `${site.domain}/${locale}`,
      siteName: site.name,
      title: `${site.name} — ${site.role}`,
      description: site.description,
      images: [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${site.name} — ${site.role}`,
      description: site.description,
      images: [site.ogImage],
    },
    robots: { index: true, follow: true },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!locales.includes(locale as Locale)) notFound()
  const t = await getTranslations({ locale, namespace: 'common' })

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    description: site.description,
    url: `${site.domain}/${locale}`,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address,
      postalCode: site.postalCode,
      addressLocality: 'Cervia',
      addressRegion: 'RA',
      addressCountry: 'IT',
    },
    sameAs: [site.socials.github, site.socials.linkedin].filter(Boolean),
    knowsAbout: ['Full stack web development', 'Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'API', 'Deploy'],
  }

  const professionalServiceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    description: site.description,
    url: `${site.domain}/${locale}`,
    provider: { '@type': 'Person', name: site.name },
    areaServed: 'IT',
    availableLanguage: ['Italian', 'English'],
    serviceType: 'Software development, consulting, and digital solutions',
  }

  const hreflangLinks = [
    { rel: 'alternate', hreflang: 'it', href: `${site.domain}/it` },
    { rel: 'alternate', hreflang: 'en', href: `${site.domain}/en` },
    { rel: 'alternate', hreflang: 'x-default', href: `${site.domain}/it` },
  ]

  return (
    <html lang={locale} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <link rel="alternate" href={`${site.domain}/it`} hrefLang="it" />
        <link rel="alternate" href={`${site.domain}/en`} hrefLang="en" />
        <link rel="alternate" href={`${site.domain}/it`} hrefLang="x-default" />
      </head>
      <body
        id="top"
        suppressHydrationWarning
        className={`min-h-dvh bg-background text-foreground ${locale === 'en' ? 'font-english' : ''}`}
      >
        <TProvider locale={locale as Locale}>
          <JsonLd id="person" data={personJsonLd} />
          <JsonLd id="professionalService" data={professionalServiceJsonLd} />
          {children}
        </TProvider>
      </body>
    </html>
  )
}