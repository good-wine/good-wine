import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import { locales, resolveLocale } from '@/i18n/routing'
import { buildPublicMetadata } from '@/lib/seo'
import { getNonce } from '@/lib/csp'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarDays, Clock3 } from 'lucide-react'
import { Badge, Button, Card, CardContent, Section } from '@buonvino/react'
import { JsonLd } from '@/components/site/json-ld'
import { WideContainer as Container } from '@/components/site/wide-container'
import { formatPostDate, getAllPosts, getPost } from '@/lib/blog'
import { site } from '@/config/site'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { ArticleActions, ReadingProgress } from '@/components/blog/article-tools'
import { CtaBand } from '@/components/marketing/cta-band'
import { PageHero } from '@/components/marketing/page-hero'
import { isProductionSite } from '@/lib/runtime'

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getAllPosts(locale).map((post) => ({ slug: post.slug, locale })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>
}): Promise<Metadata> {
  const { slug, locale } = await params
  const currentLocale = resolveLocale(locale)
  const post = getPost(slug, currentLocale)
  if (!post) return {}
  return buildPublicMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    locale: currentLocale,
    type: 'article',
    publishedTime: post.date,
    tags: post.tags,
    images: [{ url: `/${currentLocale}/blog/${post.slug}/opengraph-image` }],
  })
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>
}) {
  const { slug, locale } = await params
  const currentLocale = resolveLocale(locale)
  const post = getPost(slug, currentLocale)
  if (!post) notFound()

  const production = isProductionSite()
  const t = await getTranslations({ locale, namespace: 'articolo' })
  const nonce = await getNonce()
  const textContent = post.contentHtml
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const wordCount = textContent ? textContent.split(' ').length : 0

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    image: `${site.domain}/${locale}/blog/${post.slug}/opengraph-image`,
    author: { '@type': 'Person', name: site.name, url: site.domain },
    publisher: { '@type': 'Person', name: site.name, url: site.domain },
    mainEntityOfPage: `${site.domain}/${locale}/blog/${post.slug}`,
    inLanguage: currentLocale === 'en' ? 'en-US' : 'it-IT',
    keywords: post.tags.join(', '),
    wordCount,
    articleSection: post.tags[0],
    isAccessibleForFree: true,
  }

  return (
    <>
      <JsonLd id={`post-${post.slug}`} data={jsonLd} nonce={nonce} />
      <ReadingProgress />
      <PageHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: t('common.home'), href: `/${locale}` },
              { label: t('nav.blog'), href: `/${locale}/blog` },
              { label: post.title },
            ]}
          />
        }
        eyebrow={t('eyebrow')}
        title={post.title}
        description={post.excerpt}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-4" aria-hidden />
            {formatPostDate(post.date, currentLocale)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-4" aria-hidden />
            {t('min-di-lettura', { minutes: post.readingMinutes })}
          </span>
        </div>
        <ArticleActions />
      </PageHero>

      <Section spacing="lg">
        <Container className="max-w-3xl space-y-8">
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-medium">
                {tag}
              </Badge>
            ))}
          </div>

          <article
            className="prose-buonvino"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          <Card className="border-border/80 bg-muted/20">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <span className="font-display flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                {site.monogram}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  {t('scritto-da')}
                </p>
                <p className="font-display mt-0.5 font-bold">{site.name}</p>
                <p className="text-sm text-muted-foreground">
                  {site.role} · {site.city}
                </p>
              </div>
              <Button asChild variant="outline" className="shrink-0">
                <Link href={`/${locale}/chi-sono`}>
                  {t('chi-sono')}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="border-t pt-6 text-sm text-muted-foreground">
            <p>{t('ti-interessa')}</p>
            <div className="mt-3 flex flex-wrap gap-4">
              {production ? (
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex min-h-8 items-center font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t('contattami')}
                </a>
              ) : (
                <Link
                  href={`/${locale}/contatti`}
                  className="inline-flex min-h-8 items-center font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t('contattami')}
                </Link>
              )}
              {!production && (
                <Link
                  href={`/${locale}/servizi`}
                  className="inline-flex min-h-8 items-center font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t('vedi-i-servizi')}
                </Link>
              )}
            </div>
          </div>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand title={t('cta-title')} description={t('cta-desc')} />
        </Container>
      </Section>
    </>
  )
}
