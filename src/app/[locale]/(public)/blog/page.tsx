import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedAlternates } from '@/i18n/seo'
import { resolveLocale } from '@/i18n/routing'
import Link from 'next/link'
import { ArrowRight, CalendarDays, Clock3, PenLine } from 'lucide-react'
import { Badge, Card, CardContent, CardHeader, Section } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { formatPostDate, getAllPosts } from '@/lib/blog'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { PageHero } from '@/components/marketing/page-hero'
import { CtaBand } from '@/components/marketing/cta-band'
import { isProductionSite } from '@/lib/runtime'
import { site } from '@/config/site'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'blog' })
  return {
    title: t('meta-title'),
    description: t('meta-description'),
    alternates: localizedAlternates(resolveLocale(locale), '/blog'),
  }
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const currentLocale = resolveLocale(locale)
  const production = isProductionSite()
  const t = await getTranslations({ locale, namespace: 'blog' })
  const posts = getAllPosts(currentLocale)
  const [featured, ...rest] = posts
  const allTags = [...new Set(posts.flatMap((post) => post.tags))]

  return (
    <>
      <PageHero
        className="[&>[data-slot=container]]:py-2 sm:[&>[data-slot=container]]:py-8"
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('desc')}
        breadcrumb={<Breadcrumb />}
      >
        {allTags.slice(0, 5).map((tag) => (
          <Badge key={tag} variant="outline" className="font-medium">
            {tag}
          </Badge>
        ))}
        <a
          href={`/${locale}/blog/feed`}
          className="flex items-center gap-1.5 text-xs font-semibold text-primary underline underline-offset-4 hover:underline"
          target="_blank"
          rel="noreferrer"
        >
          <span className="size-4" aria-hidden>
            📡
          </span>
          {t('feed-rss')}
        </a>
      </PageHero>

      <Section spacing="lg">
        <Container className="space-y-10">
          {posts.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl border bg-muted/25 p-6 sm:p-8">
              <span className="flex size-10 items-center justify-center rounded-xl border bg-background text-primary">
                <PenLine className="size-5" aria-hidden />
              </span>
              <h2 className="font-display text-xl font-bold">{t('sto-scrivendo')}</h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                {t('sto-scrivendo-desc')}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href={`/${locale}/portfolio`}
                  className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t('vedi-portfolio')}
                </Link>
                {production ? (
                  <a
                    href={`mailto:${site.email}`}
                    className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {t('scrivimi')}
                  </a>
                ) : (
                  <Link
                    href={`/${locale}/contatti`}
                    className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {t('scrivimi')}
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <>
              {featured && (
                <Card className="group overflow-hidden border-border/80 bg-card/80">
                  <Link
                    href={`/${locale}/blog/${featured.slug}`}
                    className="grid gap-0 md:grid-cols-[1.25fr_0.75fr]"
                  >
                    <div className="space-y-4 p-6 sm:p-8">
                      <p className="eyebrow">{t('in-evidenza')}</p>
                      <h2 className="font-display text-balance text-2xl leading-tight font-bold text-foreground group-hover:underline group-hover:decoration-primary/40 group-hover:underline-offset-4 sm:text-3xl">
                        {featured.title}
                      </h2>
                      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {featured.excerpt}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="size-3.5" aria-hidden />
                          {formatPostDate(featured.date, currentLocale)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 className="size-3.5" aria-hidden />
                          {t('minuti-di-lettura', { minutes: featured.readingMinutes })}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {featured.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="font-medium">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <span className="link-arrow inline-flex pt-1 text-sm">
                        {t('leggi-articolo')}
                        <ArrowRight className="size-4" aria-hidden />
                      </span>
                    </div>

                    <div className="relative hidden min-h-64 overflow-hidden bg-gradient-to-br from-[#7A3446] via-[#4A1E2F] to-[#241017] p-6 text-white md:block">
                      <div
                        className="absolute inset-0 opacity-15 [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:28px_28px]"
                        aria-hidden
                      />
                      <div
                        className="absolute -top-16 -right-16 size-56 rounded-full bg-white/10 blur-3xl"
                        aria-hidden
                      />
                      <div className="relative flex h-full flex-col justify-between">
                        <span className="w-fit rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase backdrop-blur">
                          {t('note-di-lavoro')}
                        </span>
                        <div>
                          <p className="font-display text-5xl leading-none font-bold tracking-tighter text-white/90">
                            {String(featured.readingMinutes).padStart(2, '0')}
                          </p>
                          <p className="mt-2 text-xs text-white/70">
                            {t('minuti-di-lettura', { minutes: featured.readingMinutes })}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {featured.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] text-white/80 backdrop-blur"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                </Card>
              )}

              {rest.length > 0 && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
                  {rest.map((post) => (
                    <Card
                      key={post.slug}
                      className="group flex h-full flex-col border-border/80 bg-card/80 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-card-hover"
                    >
                      <CardHeader className="gap-2">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span>{formatPostDate(post.date, currentLocale)}</span>
                          <span aria-hidden>·</span>
                          <span>{t('minuti-di-lettura', { minutes: post.readingMinutes })}</span>
                        </div>
                        <CardTitle className="text-xl leading-snug">
                          <Link
                            href={`/${locale}/blog/${post.slug}`}
                            className="text-foreground transition-colors group-hover:underline group-hover:decoration-primary/40 group-hover:underline-offset-4"
                          >
                            {post.title}
                          </Link>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="mt-auto space-y-4">
                        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {post.excerpt}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {post.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-[11px] font-medium">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <Link
                          href={`/${locale}/blog/${post.slug}`}
                          className="link-arrow inline-flex text-sm"
                        >
                          {t('leggi')}
                          <ArrowRight className="size-4" aria-hidden />
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand title={t('preferisci-parlare')} description={t('preferisci-parlare-desc')} />
        </Container>
      </Section>
    </>
  )
}
