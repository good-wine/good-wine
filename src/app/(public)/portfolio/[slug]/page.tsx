import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, ExternalLink, Target, TrendingUp, Workflow } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, JsonLd, Section } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { getProject, projects } from '@/config/projects'
import { site } from '@/config/site'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { CtaBand } from '@/components/marketing/cta-band'
import { PageHero } from '@/components/marketing/page-hero'

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/portfolio/${project.slug}` },
    openGraph: {
      title: `${project.title} · ${site.name}`,
      description: project.summary,
      url: `/portfolio/${project.slug}`,
    },
  }
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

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
      <JsonLd id={`project-${project.slug}`} data={jsonLd} />
      <PageHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Portfolio', href: '/portfolio' },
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
                  Il contributo
                </p>
                <p className="mt-1 font-medium">{project.role}</p>
              </div>
              <div className="border-t pt-4">
                <p className="mb-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  Tecnologie e ambiti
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
          <Link href="/contatti">
            Parliamo di un progetto simile
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/servizi">Vedi i servizi</Link>
        </Button>
        <Button asChild variant="ghost" size="lg">
          <a href={project.sourceUrl} target="_blank" rel="noreferrer noopener">
            Apri la fonte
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
                <p className="eyebrow mt-2">Contesto</p>
                <CardTitle level={2} className="text-2xl">
                  Il problema e il progetto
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
                <p className="eyebrow mt-2">Approccio</p>
                <CardTitle level={2} className="text-2xl">
                  Come è stato affrontato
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
                <p className="eyebrow">In evidenza</p>
                <CardTitle level={2} className="text-2xl">
                  Scelte e caratteristiche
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
            Vuoi approfondire questo progetto?{' '}
            <Link
              href="/contatti"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Scrivimi
            </Link>{' '}
            definiamo insieme vincoli, priorità e possibili scelte.
          </p>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand
            title="Hai un’esigenza simile?"
            description="Partiamo dal problema, non dalla tecnologia. Raccontami il contesto."
          />
        </Container>
      </Section>
    </>
  )
}
