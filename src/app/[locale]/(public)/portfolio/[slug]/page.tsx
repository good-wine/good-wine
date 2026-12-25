import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ExternalLink, Target, TrendingUp, Workflow } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Section } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { JsonLd } from '@/components/site/json-ld'
import { WideContainer as Container } from '@/components/site/wide-container'
import { getProject, projects } from '@/config/projects'
import { isProductionSite } from '@/lib/runtime'
import { site } from '@/config/site'
import { locales, resolveLocale } from '@/i18n/routing'
import { getNonce } from '@/lib/csp'
import { buildPublicMetadata } from '@/lib/seo'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { CtaBand } from '@/components/marketing/cta-band'
import { PageHero } from '@/components/marketing/page-hero'

export function generateStaticParams() {
  return locales.flatMap((locale) => projects.map((project) => ({ slug: project.slug, locale })))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>
}): Promise<Metadata> {
  const { slug, locale } = await params
  const project = getProject(slug, resolveLocale(locale))
  if (!project) return {}
  return buildPublicMetadata({
    title: project.title,
    description: project.summary,
    path: `/portfolio/${project.slug}`,
    locale: resolveLocale(locale),
    images: [{ url: `/${resolveLocale(locale)}/portfolio/${project.slug}/opengraph-image` }],
  })
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>
}) {
  const { slug, locale } = await params
  const currentLocale = resolveLocale(locale)
  const project = getProject(slug, currentLocale)
  if (!project) notFound()

  const production = isProductionSite()
  const t = await getTranslations({ locale, namespace: 'progetto' })
  const tPortfolio = await getTranslations({ locale, namespace: 'portfolio' })
  const nonce = await getNonce()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    contributor: { '@type': 'Person', name: site.name, url: site.domain },
    keywords: project.stack.join(', '),
    url: project.sourceUrl,
  }

  return (
    <>
      <JsonLd id={`project-${project.slug}`} data={jsonLd} nonce={nonce} />
      <PageHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: t('common.home'), href: `/${locale}` },
              { label: t('nav.portfolio'), href: `/${locale}/portfolio` },
              { label: project.title },
            ]}
          />
        }
        eyebrow={project.eyebrow}
        title={project.title}
        description={project.summary}
        aside={
          <Card className="overflow-hidden border-primary/20 bg-card/90 shadow-soft backdrop-blur">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#7A3446] via-[#4A1E2F] to-[#241017] p-5 text-white">
              <div
                className="absolute inset-0 opacity-15 [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:28px_28px]"
                aria-hidden
              />
              <div className="relative flex flex-col items-start gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-white/70 uppercase">
                    {project.typeLabel}
                  </p>
                  <p className="font-display mt-1 text-2xl leading-none font-bold tracking-tight">
                    {project.title}
                  </p>
                </div>
                <Badge className="max-w-full border-white/20 bg-white/10 text-left text-white whitespace-normal backdrop-blur">
                  {project.role}
                </Badge>
              </div>
            </div>
            <CardContent className="space-y-4 p-5 text-sm sm:p-6">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {t('il-contributo')}
                </p>
                <p className="mt-1 font-medium">{project.role}</p>
              </div>
              <div className="border-t pt-4">
                <p className="mb-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {t('tecnologie-e-ambiti')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <Badge key={tech} variant="outline" className="font-medium">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
              {project.statusNote && (
                <p className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-xs leading-relaxed">
                  {project.statusNote}
                </p>
              )}
              <Button asChild variant="outline" className="w-full">
                <a href={project.sourceUrl} target="_blank" rel="noreferrer noopener">
                  {project.sourceLabel}
                  <ExternalLink className="size-4" aria-hidden />
                </a>
              </Button>
            </CardContent>
          </Card>
        }
      >
        <Button asChild size="lg">
          {production ? (
            <a href={`mailto:${site.email}`}>
              {tPortfolio('parliamo-progetto-similare')}
              <ArrowRight className="size-4" />
            </a>
          ) : (
            <Link href={`/${locale}/contatti`}>
              {tPortfolio('parliamo-progetto-similare')}
              <ArrowRight className="size-4" />
            </Link>
          )}
        </Button>
        {!production && (
          <Button asChild variant="outline" size="lg">
            <Link href={`/${locale}/servizi`}>{tPortfolio('vedi-i-servizi')}</Link>
          </Button>
        )}
        <Button asChild variant="ghost" size="lg">
          <a href={project.sourceUrl} target="_blank" rel="noreferrer noopener">
            {tPortfolio('apri-fonte')}
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </Button>
      </PageHero>

      <Section spacing="lg">
        <Container className="space-y-8 sm:space-y-10">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="border-border/80 bg-card/80">
              <CardHeader>
                <span className="flex size-10 items-center justify-center rounded-xl border bg-primary/5 text-primary">
                  <Target className="size-5" aria-hidden />
                </span>
                <p className="eyebrow mt-2">{t('contesto')}</p>
                <CardTitle level={2} className="text-2xl">
                  {t('il-problema-e-il-progetto')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {project.description[0]}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card/80">
              <CardHeader>
                <span className="flex size-10 items-center justify-center rounded-xl border bg-primary/5 text-primary">
                  <Workflow className="size-5" aria-hidden />
                </span>
                <p className="eyebrow mt-2">{t('approccio-progetto')}</p>
                <CardTitle level={2} className="text-2xl">
                  {t('come-e-stato-affrontato')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {project.description[1]}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="relative overflow-hidden border-primary/20 bg-primary/5">
            <div className="surface-grid absolute inset-0 opacity-40" aria-hidden />
            <CardHeader className="relative flex-row items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-background text-primary">
                <TrendingUp className="size-5" aria-hidden />
              </span>
              <div>
                <p className="eyebrow">{t('in-evidenza')}</p>
                <CardTitle level={2} className="text-2xl">
                  {t('scelte-e-caratteristiche')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="relative grid gap-4 sm:grid-cols-3">
              {project.highlights.map((highlight) => (
                <div key={highlight} className="rounded-xl border bg-background/80 p-4">
                  <p className="text-sm font-semibold">{highlight}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground">
            {t('vuoi-approfondire')}{' '}
            {production ? (
              <a
                href={`mailto:${site.email}`}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {t('scrivimi')}
              </a>
            ) : (
              <Link
                href={`/${locale}/contatti`}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {t('scrivimi')}
              </Link>
            )}{' '}
            {t('definiamo-insieme')}
          </p>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand
            title={t('hai-esigenza-similare')}
            description={t('hai-esigenza-similare-desc')}
          />
        </Container>
      </Section>
    </>
  )
}
