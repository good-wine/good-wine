import type { Metadata, Viewport } from 'next'
import './globals.css'
import { atkinson, lexend } from '@/app/fonts'
import { JsonLd, SkipToContent } from '@buonvino/react'
import { hasPlaceholderPhone, hasPlaceholderVat, site } from '@/config/site'
import { Providers } from '@/components/providers'
import { CookieConsent } from '@/components/site/cookie-consent'
import { ServiceWorkerRegistration } from '@/components/site/service-worker-registration'
import { Toaster } from '@/components/ui/toaster'
import { BackToTop } from '@/components/ui/back-to-top'
import { PageTransition } from '@/components/ui/page-transition'

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.domain }],
  creator: site.name,
  publisher: site.legalName,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'it_IT',
    alternateLocale: ['en_US'],
    url: site.domain,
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
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    apple: [{ url: '/icon.svg' }],
  },
  category: 'technology',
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

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: site.role,
  description: site.description,
  url: site.domain,
  email: site.email,
  ...(!hasPlaceholderPhone() ? { telephone: site.phone } : {}),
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
  ...(!hasPlaceholderVat() ? { taxID: site.vatNumber } : {}),
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: site.name,
  url: site.domain,
  description: site.description,
  inLanguage: 'it-IT',
  publisher: {
    '@type': 'Person',
    name: site.name,
    url: site.domain,
  },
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
  description: site.description,
  url: site.domain,
  provider: {
    '@type': 'Person',
    name: site.name,
  },
  areaServed: 'IT',
  availableLanguage: ['Italian', 'English'],
  serviceType: 'Software development, consulting, and digital solutions',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" suppressHydrationWarning data-scroll-behavior="smooth">
      <body
        id="top"
        suppressHydrationWarning
        className={`
          min-h-dvh bg-background text-foreground
          ${atkinson.className} ${lexend.className}
        `}
      >
        <PageTransition>
          <Providers>
            <SkipToContent targetId="contenuto" label="Vai al contenuto" />
            {children}
            <CookieConsent />
            <JsonLd id="person" data={personJsonLd} />
            <JsonLd id="website" data={websiteJsonLd} />
            <JsonLd id="organization" data={organizationJsonLd} />
            <JsonLd id="professionalService" data={professionalServiceJsonLd} />
            <link rel="manifest" href="/manifest.json" />
            <ServiceWorkerRegistration />
            <Toaster />
            <BackToTop threshold={300} />
          </Providers>
        </PageTransition>
      </body>
    </html>
  )
}