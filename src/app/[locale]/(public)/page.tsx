import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Code2,
  Gauge,
  Info,
  MapPin,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Section, StatusBadge } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { locales, resolveLocale } from '@/i18n/routing'
import { site } from '@/config/site'
import { getServices } from '@/config/catalog'
import { buildPublicMetadata } from '@/lib/seo'
import { getProjects, type Project } from '@/config/projects'
import { getSkillGroups } from '@/config/skills'
import { getAllPosts, formatPostDate } from '@/lib/blog'
import { isProductionSite } from '@/lib/runtime'
import { SectionHeading } from '@/components/marketing/section-heading'
import { ServiceCard } from '@/components/marketing/service-card'
import { ProjectShowcaseCard } from '@/components/marketing/project-showcase-card'
import { Reveal } from '@/components/ui/reveal'

type StepKey = 'capire' | 'progettare' | 'costruire' | 'mettere-online'

const stepIcons: Record<StepKey, typeof Sparkles> = {
  capire: Sparkles,
  progettare: Workflow,
  costruire: Code2,
  'mettere-online': Gauge,
}

const techStack = ['TypeScript', 'Next.js', 'React', 'PostgreSQL', 'Rust', 'Python']

const trustItemsKeys = ['risposta-1-giorno', 'perimetro-costi', 'codice-documentazione']

function HeroVisual({ project, locale }: { project: Project; locale: 'it' | 'en' }) {
  return (
    <Link
      href={`/${locale}/portfolio/${project.slug}`}
      className="group relative block rounded-[1.75rem] bg-[#281b1e] p-6 text-[#fbf5ec] shadow-[0_32px_80px_-40px_rgba(40,27,30,0.65)] transition-transform duration-500 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 sm:p-8 lg:p-10"
    >
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden>
        <span className="absolute -right-20 -top-24 size-80 rounded-full border border-white/10" />
        <span className="absolute -right-8 -top-12 size-56 rounded-full border border-white/10" />
        <span className="absolute -right-3 top-1/2 h-px w-2/3 bg-white/10" />
        <span className="absolute right-1/3 top-0 h-full w-px bg-white/10" />
        <span className="absolute -bottom-24 -left-16 size-72 rounded-full border border-white/10" />
      </div>

      <div className="relative flex min-h-[25rem] flex-col justify-between gap-12 sm:min-h-[29rem]">
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">
            {locale === 'it' ? 'Progetto selezionato' : 'Selected project'}
          </span>
          <span className="font-mono text-xs tabular-nums text-white/60">01</span>
        </div>

        <div className="space-y-5">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#e6a1b5]">
            {project.eyebrow}
          </p>
          <h2 className="max-w-[12ch] font-display text-4xl leading-[0.98] font-semibold tracking-[-0.05em] text-balance sm:text-5xl lg:text-6xl">
            {project.title}
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white/70 sm:text-base">
            {project.summary}
          </p>
        </div>

        <div className="space-y-5 border-t border-white/15 pt-5">
          <p className="max-w-md text-xs leading-relaxed text-white/60 sm:text-sm">
            {project.role}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ul
              className="flex flex-wrap gap-2"
              aria-label={locale === 'it' ? 'Tecnologie del progetto' : 'Project technologies'}
            >
              {project.stack.slice(0, 3).map((technology) => (
                <li
                  key={technology}
                  className="rounded-full border border-white/20 px-2.5 py-1 font-mono text-[10px] text-white/75"
                >
                  {technology}
                </li>
              ))}
            </ul>
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/30 transition-colors group-hover:bg-white group-hover:text-[#281b1e]">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const currentLocale = resolveLocale(locale)
  const t = await getTranslations({ locale, namespace: 'home' })

  return buildPublicMetadata({
    title: t('meta-title'),
    description: t('meta-description'),
    path: '/',
    locale: currentLocale,
  })
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const currentLocale = resolveLocale(locale)
  const production = isProductionSite()
  const t = await getTranslations({ locale, namespace: 'home' })
  const tCommon = await getTranslations({ locale, namespace: 'common' })
  const featuredServices = getServices(currentLocale)
    .filter((service) => service.featured)
    .slice(0, 4)
  const featuredProjects = getProjects(currentLocale).slice(0, 3)
  const skillGroups = getSkillGroups(currentLocale)
  const posts = getAllPosts(currentLocale).slice(0, 3)

  return (
    <>
      <section className="home-hero relative isolate overflow-hidden border-b">
        <div className="absolute inset-x-0 top-0 h-px bg-primary/25" aria-hidden />

        <Container className="relative grid gap-10 py-8 sm:gap-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
          <Reveal once className="max-w-2xl space-y-5 sm:space-y-9">
            <div className="space-y-4 sm:space-y-6">
              <p className="eyebrow">{t('full-stack-freelance')}</p>
              <h1 className="max-w-[13ch] text-[clamp(2.4rem,6.4vw,6.25rem)] leading-[0.94] tracking-[-0.055em] text-balance">
                {t('dal-problema')} <span className="text-gradient">{t('prodotto-software')}</span>
              </h1>
              <p className="max-w-[48ch] text-base leading-relaxed text-muted-foreground sm:text-xl">
                {t('dal-problema-desc')}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="group h-12 rounded-md px-6 text-base shadow-[0_8px_24px_-12px_rgba(74,31,42,0.7)]"
              >
                {production ? (
                  <a href={`mailto:${site.email}`}>
                    {t('raccontami-progetto')}
                    <ArrowUpRight
                      className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </a>
                ) : (
                  <Link href={`/${locale}/contatti`}>
                    {t('raccontami-progetto')}
                    <ArrowUpRight
                      className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                )}
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 rounded-md border-border/80 bg-transparent px-6 text-base hover:bg-background/70"
              >
                <Link href={production ? `/${locale}/portfolio` : `/${locale}/servizi`}>
                  {production ? t('esplora-progetti') : t('esplora-servizi')}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="success" label={tCommon('disponibilita')} showDot />
              <span className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-muted-foreground">
                <MapPin className="size-3.5 text-primary" aria-hidden />
                {t('cervia-italia')}
              </span>
            </div>

            <ul className="grid max-w-2xl gap-x-5 gap-y-3 border-t border-border/70 pt-5 text-sm text-muted-foreground sm:grid-cols-3">
              {trustItemsKeys.map((key) => (
                <li key={key} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span className="leading-snug">{t(key)}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          {featuredProjects[0] && (
            <Reveal once className="hidden lg:block">
              <HeroVisual project={featuredProjects[0]} locale={currentLocale} />
            </Reveal>
          )}
        </Container>

        <div className="border-t border-border/70">
          <Container className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-8">
            <p className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {t('stack-quotidiano')}
            </p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground/75">
              {techStack.map((technology) => (
                <li key={technology}>{technology}</li>
              ))}
            </ul>
          </Container>
        </div>
      </section>

      {!production && (
        <Section spacing="lg">
          <Reveal once>
            <Container className="space-y-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow={t('servizi')}
                  title={t('modo-chiaro')}
                  description={t('servizi-desc')}
                />
                <Button asChild variant="outline" className="self-start md:self-auto">
                  <Link href={`/${locale}/servizi`}>
                    {t('tutti-i-servizi')}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {featuredServices.map((service) => (
                  <ServiceCard key={service.slug} service={service} />
                ))}
              </div>

              <p className="flex items-start gap-2 rounded-xl border border-border/70 bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {t('prezzi-indicativi')}
              </p>
            </Container>
          </Reveal>
        </Section>
      )}

      <Section spacing="lg" className="border-y bg-muted/25">
        <Reveal once>
          <Container className="space-y-10">
            <SectionHeading
              eyebrow={t('metodo')}
              title={t('meno-sorprese')}
              description={t('metodo-desc')}
            />

            <div className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div
                className="absolute top-8 right-0 left-0 hidden h-px bg-border lg:block"
                aria-hidden
              />
              {[
                { key: 'capire', icon: Sparkles },
                { key: 'progettare', icon: Workflow },
                { key: 'costruire', icon: Code2 },
                { key: 'mettere-online', icon: Gauge },
              ].map((step, index) => {
                const Icon = stepIcons[step.key as StepKey]
                return (
                  <div
                    key={step.key}
                    className="group relative space-y-4 border-t border-border/70 bg-transparent py-5 transition-colors duration-300 hover:border-primary"
                  >
                    <div className="flex items-center gap-3">
                      <span className="relative z-10 grid size-10 place-items-center rounded-full border border-border bg-background text-primary transition-colors duration-300 group-hover:border-primary/40 group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="font-mono text-xs tracking-wider text-muted-foreground">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold">
                      {t(`steps.${step.key}.title`)}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t(`steps.${step.key}.text`)}
                    </p>
                  </div>
                )
              })}
            </div>
          </Container>
        </Reveal>
      </Section>

      <Section spacing="lg">
        <Reveal once>
          <Container className="space-y-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow={t('portfolio')}
                title={t('portfolio-title')}
                description={t('portfolio-desc')}
              />
              <Button asChild variant="outline" className="self-start md:self-auto">
                <Link href={`/${locale}/portfolio`}>
                  {t('vedi-tutti-progetti')}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProjects.map((project) => (
                <ProjectShowcaseCard key={project.slug} project={project} />
              ))}
            </div>
          </Container>
        </Reveal>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Reveal once>
          <Container className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="space-y-6">
              <SectionHeading
                eyebrow={t('chi-sono')}
                title={t('chi-sono-title')}
                description={t('chi-sono-desc')}
              />
              <p className="max-w-xl leading-relaxed text-muted-foreground">
                {t('chi-sono-metodo')}
              </p>
              <div className="flex flex-wrap gap-2">
                {skillGroups
                  .flatMap((group) => group.items.slice(0, 2))
                  .slice(0, 8)
                  .map((skill, index) => (
                    <Badge key={`${skill}-${index}`} variant="outline" className="text-[11px]">
                      {skill}
                    </Badge>
                  ))}
              </div>
              <Button asChild variant="outline">
                <Link href={`/${locale}/chi-sono`}>
                  {t('conosci-percorso')}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>

            <div className="relative">
              <div
                className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-primary/10 via-transparent to-accent/10 blur-2xl"
                aria-hidden
              />
              <Card className="relative overflow-hidden border-border/70 bg-card">
                <CardContent className="relative space-y-6 p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-14 place-items-center rounded-sm bg-primary font-display text-xl font-semibold text-primary-foreground">
                      {site.monogram}
                    </span>
                    <Badge variant="outline" className="bg-background/70">
                      {t('freelance-italia')}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-xl font-bold">{site.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {site.role} · {site.city}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'].map((skill) => (
                      <Badge key={skill} variant="outline" className="text-[11px]">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  <div className="space-y-3 border-t pt-5 text-sm">
                    <p className="flex items-center gap-2.5">
                      <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                      {t('lavoro-remoto')}
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Clock3 className="size-4 shrink-0 text-primary" aria-hidden />
                      {t('risposta-1-giorno')}
                    </p>
                    <p className="flex items-center gap-2.5">
                      <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
                      {t('preventivo-fatturazione')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </Container>
        </Reveal>
      </Section>

      {posts.length > 0 && (
        <Section spacing="lg">
          <Reveal once>
            <Container className="space-y-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <SectionHeading
                  eyebrow={t('blog')}
                  title={t('blog-title')}
                  description={t('blog-desc')}
                />
                <Button asChild variant="outline" className="self-start md:self-auto">
                  <Link href={`/${locale}/blog`}>
                    {t('vedi-tutti-articoli')}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <Card
                    key={post.slug}
                    className="group flex h-full flex-col border-border/80 glass-panel fade-in-up hover-lift hover:shadow-card-hover transition-all duration-500"
                  >
                    <CardHeader className="gap-3">
                      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                        <span>{formatPostDate(post.date, currentLocale)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="size-3.5" aria-hidden />
                          {t('min-di-lettura', { minutes: post.readingMinutes })}
                        </span>
                      </div>
                      <CardTitle className="text-lg leading-snug">
                        <Link
                          href={`/${locale}/blog/${post.slug}`}
                          className="text-foreground transition-colors hover:underline hover:decoration-primary/40 hover:underline-offset-4"
                        >
                          {post.title}
                        </Link>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="mt-auto flex flex-1 flex-col gap-4">
                      <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
                        {post.excerpt}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-[10px]">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <Link href={`/${locale}/blog/${post.slug}`} className="link-arrow text-sm">
                        {t('leggi-articolo')}
                        <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </Container>
          </Reveal>
        </Section>
      )}
    </>
  )
}
