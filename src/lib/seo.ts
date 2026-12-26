import { Metadata } from 'next'
import { site } from '@/config/site'
import { localizedAlternates } from '@/i18n/seo'
import { localizedUrl, type Locale } from '@/i18n/routing'
import { env } from '@/lib/env'

export type SEOType = 'website' | 'article' | 'product'

export type PublicSEOInput = {
  title: string
  description: string
  path: string
  locale: Locale
  type?: SEOType
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
  section?: string
  tags?: string[]
  images?: Array<{ url: string; width?: number; height?: number; alt?: string }>
  noindex?: boolean
}

export async function buildPublicMetadata(input: PublicSEOInput): Promise<Metadata> {
  const {
    title,
    description,
    path,
    locale,
    type = 'website',
    publishedTime,
    modifiedTime,
    authors,
    section,
    tags,
    images,
    noindex = false,
  } = input

  const ogLocale = locale === 'en' ? 'en_US' : 'it_IT'
  const url = localizedUrl(locale, path, site.domain)

  const ogImages = images?.length
    ? images
    : [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }]
  const absoluteOgImages = ogImages.map((image) => ({
    ...image,
    url: /^https?:\/\//.test(image.url)
      ? image.url
      : new URL(image.url.startsWith('/') ? image.url : `/${image.url}`, site.domain).toString(),
  }))

  const adsenseVerification = env().NEXT_PUBLIC_ADSENSE_VERIFICATION
  const adsenseAccount = env().NEXT_PUBLIC_ADSENSE_ACCOUNT

  const articleProps =
    type === 'article'
      ? {
          publishedTime: publishedTime ?? undefined,
          modifiedTime: modifiedTime ?? undefined,
          authors: authors ?? [site.name],
          section,
          tags,
        }
      : {}

  const openGraph = {
    type,
    locale: ogLocale,
    alternateLocale: [locale === 'en' ? 'it_IT' : 'en_US'],
    url,
    siteName: site.name,
    title,
    description,
    images: ogImages,
    ...articleProps,
  } as Metadata['openGraph']

  return {
    metadataBase: new URL(site.domain),
    title: { absolute: title },
    description,
    applicationName: site.name,
    authors: [{ name: site.name, url: site.domain }],
    creator: site.name,
    publisher: site.legalName,
    keywords: [...site.seo.keywords[locale]],
    category: 'technology',
    alternates: localizedAlternates(locale, path),
    openGraph: {
      ...openGraph,
      images: absoluteOgImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: site.name,
      site: site.name,
      images: absoluteOgImages.map((img) => img.url),
    },
    robots: {
      index: !noindex,
      follow: !noindex,
      googleBot: {
        index: !noindex,
        follow: !noindex,
      },
    },
    icons: {
      icon: [
        { url: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
        { url: '/favicon.ico', type: 'image/x-icon', sizes: '16x16 32x32 48x48' },
        { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    manifest: '/manifest.json',
    ...(adsenseVerification || adsenseAccount
      ? {
          other: {
            ...(adsenseVerification ? { 'google-site-verification': adsenseVerification } : {}),
            ...(adsenseAccount ? { 'google-adsense-account': adsenseAccount } : {}),
          },
        }
      : {}),
  }
}
