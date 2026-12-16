import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Code2,
  Database,
  Gauge,
  Info,
  LayoutDashboard,
  Lock,
  MapPin,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
  Zap,
} from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, Section, StatusBadge } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { cn } from '@/lib/cn'
import { locales, resolveLocale } from '@/i18n/routing'
import { localizedAlternates } from '@/i18n/seo'
import { site } from '@/config/site'
import { getServices } from '@/config/catalog'
import { getProjects } from '@/config/projects'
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

const techStack = [
  'TypeScript',
  'Next.js',
  'React',
  'Node.js',
  'PostgreSQL',
  'Tailwind CSS',
  'Drizzle ORM',
  'Docker',
  'Vercel',
  'Stripe',
]

const trustItemsKeys = ['risposta-1-giorno', 'perimetro-costi', 'codice-documentazione']

function HeroVisual({ t }: { t: (key: string) => string }) {
  const bars = [38, 52, 44, 66, 58, 78, 70, 88, 64, 76, 86, 94]
  const stats = [
    { label: t('uptime'), value: '—' },
    { label: t('build'), value: '—' },
    { label: t('test'), value: '—' },
  ]
  const sidebarItems = [LayoutDashboard, CalendarClock, Users, Database, Settings]
  const healthRows = [
    { icon: Server, label: t('api'), value: t('esempio') },
    { icon: Database, label: t('database'), value: t('esempio') },
    { icon: ShieldCheck, label: t('deploy'), value: t('esempio') },
  ]

  return (
    <div className="relative mx-auto w-full max-w-[540px] lg:max-w-[44rem]" aria-hidden>
      <div className="absolute -inset-8 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/20 via-accent/10 to-transparent blur-3xl" />

      <div className="absolute -top-4 -right-3 z-20 hidden items-center gap-2 rounded-full border bg-background/90 px-3 py-1.5 text-xs font-medium shadow-soft backdrop-blur sm:flex">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--color-emerald-500)]/50" />
          <span className="relative inline-flex size-2 rounded-full bg-[var(--color-emerald-500)]" />
        </span>
        {t('prototipo-ui')}
      </div>

      <Card className="overflow-hidden border-primary/15 glass-panel-adaptive shadow-lg shadow-primary/10">
        <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2.5 sm:px-4">
          <span className="flex gap-1.5">
            <span className="size-2 rounded-full bg-destructive/60" />
            <span className="size-2 rounded-full bg-accent/80" />
            <span className="size-2 rounded-full bg-[var(--color-emerald-500)]/70" />
          </span>
          <span className="mx-auto flex items-center gap-1.5 rounded-md border bg-background/70 px-2.5 py-1 text-[10px] text-muted-foreground">
            <Lock className="size-2.5" aria-hidden />
            goodwine.click/dashboard
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-[var(--color-emerald-500)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--color-emerald-700)] dark:text-[var(--color-emerald-500)]">
            <span className="size-1.5 rounded-full bg-[var(--color-emerald-500)]" />
            {t('ui-demo')}
          </span>
        </div>

        <div className="grid grid-cols-[44px_1fr] sm:grid-cols-[48px_1fr]">
          <div className="flex flex-col items-center gap-2 border-r bg-muted/20 py-4">
            {sidebarItems.map((Icon, index) => (
              <span
                key={index}
                className={cn(
                  'grid size-8 place-items-center rounded-lg text-muted-foreground',
                  index === 0 && 'bg-primary text-primary-foreground shadow-sm',
                )}
              >
                <Icon className="size-4" aria-hidden />
              </span>
            ))}
          </div>

          <div className="min-w-0 space-y-3.5 p-3.5 pb-10 sm:space-y-4 sm:p-5 sm:pb-12">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  {t('area-cliente-esempio')}
                </p>
                <p className="font-display text-base font-bold sm:text-lg">
                  {t('riepilogo-attivita')}
                </p>
              </div>
              <span className="shrink-0 rounded-full border bg-background px-2 py-1 text-[10px] text-muted-foreground">
                {t('dati-illustrativi')}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border bg-background/70 px-2.5 py-2">
                  <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
                    {stat.label}
                  </p>
                  <p className="font-display text-sm font-bold sm:text-base">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border bg-background/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold sm:text-xs">{t('grafico-dimostrativo')}</p>
              </div>
              <div className="mt-3 flex h-16 items-end gap-1 sm:h-20">
                {bars.map((height, index) => (
                  <span
                    key={index}
                    className={cn(
                      'flex-1 rounded-t-sm',
                      index === bars.length - 1 ? 'bg-primary' : 'bg-primary/25',
                    )}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-muted-foreground sm:text-[10px]">
                <span>{t('lun')}</span>
                <span>{t('mer')}</span>
                <span>{t('ven')}</span>
                <span>{t('dom')}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              {healthRows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 rounded-lg border bg-background/60 px-2.5 py-1.5"
                >
                  <span className="flex items-center gap-2 text-[10px] font-medium sm:text-xs">
                    <row.icon className="size-3.5 text-primary" aria-hidden />
                    {row.label}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-[var(--color-emerald-500)] sm:text-[10px]">
                    <CheckCircle2 className="size-3" aria-hidden />
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="absolute right-4 -bottom-5 z-20 hidden items-center gap-2 rounded-xl border bg-background/95 px-3 py-2 shadow-lg backdrop-blur sm:flex">
        <span className="grid size-8 place-items-center rounded-lg bg-accent/15 text-accent-foreground">
          <Zap className="size-4" aria-hidden />
        </span>
        <div>
          <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
            {t('anteprima')}
          </p>
          <p className="font-display text-sm font-bold">{t('ui-demo')}</p>
        </div>
      </div>
    </div>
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

  const ogLocale = currentLocale === 'en' ? 'en_US' : 'it_IT'

  return {
    metadataBase: new URL(site.domain),
    title: {
      default: t('meta-title'),
      template: `%s · ${site.name}`,
    },
    description: t('meta-description'),
    keywords: [...site.seo.keywords[currentLocale]],
    alternates: localizedAlternates(currentLocale, '/'),
    openGraph: {
      type: 'website',
      locale: ogLocale,
      url: `${site.domain}/${currentLocale}`,
      siteName: site.name,
      title: t('meta-title'),
      description: t('meta-description'),
      images: [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('meta-title'),
      description: t('meta-description'),
      images: [site.ogImage],
    },
    robots: { index: true, follow: true },
  }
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
      <section className="relative isolate overflow-hidden border-b">
        <div className="hero-glow absolute inset-0 -z-10" aria-hidden />
        <div className="surface-grid absolute inset-0 -z-10 opacity-50" aria-hidden />
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent"
          aria-hidden
        />

        <Container className="relative grid gap-10 py-12 sm:gap-12 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-24">
          <Reveal once className="max-w-2xl space-y-6 sm:space-y-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="success" label={tCommon('disponibilita')} showDot />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
                <MapPin className="size-3.5 text-primary" aria-hidden />
                {t('cervia-italia')}
              </span>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <p className="eyebrow">{t('full-stack-freelance')}</p>
              <h1 className="max-w-[16ch] text-balance">
                {t('dal-problema')} <span className="text-gradient">{t('prodotto-software')}</span>
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                {t('dal-problema-desc')}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="group h-12 px-6 text-base shadow-lg shadow-primary/20"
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
                className="h-12 border-border/80 bg-background/60 px-6 text-base backdrop-blur hover:bg-background"
              >
                <Link href={production ? `/${locale}/portfolio` : `/${locale}/servizi`}>
                  {production ? t('esplora-progetti') : t('esplora-servizi')}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>

            <ul className="grid gap-3 pt-1 text-sm text-muted-foreground sm:grid-cols-3">
              {trustItemsKeys.map((key) => (
                <li key={key} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span className="leading-snug">{t(key)}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal once className="hidden lg:block">
            <HeroVisual t={t} />
          </Reveal>
        </Container>

        <div className="border-t bg-background/60 backdrop-blur">
          <Container className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:gap-6">
            <p className="shrink-0 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              {t('stack-quotidiano')}
            </p>
            <div className="marquee flex-1">
              <div className="marquee-track">
                <ul className="flex shrink-0 items-center gap-8 pr-8">
                  {techStack.map((tech) => (
                    <li
                      key={tech}
                      className="flex items-center gap-2 text-sm font-medium whitespace-nowrap text-muted-foreground"
                    >
                      <span className="size-1 rounded-full bg-primary/50" aria-hidden />
                      {tech}
                    </li>
                  ))}
                </ul>
                <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden>
                  {techStack.map((tech) => (
                    <li
                      key={`${tech}-dup`}
                      className="flex items-center gap-2 text-sm font-medium whitespace-nowrap text-muted-foreground"
                    >
                      <span className="size-1 rounded-full bg-primary/50" />
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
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
                className="absolute top-8 right-0 left-0 hidden h-[1px] bg-gradient-to-r from-transparent via-border to-transparent lg:block"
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
                    className="group relative space-y-4 p-5 rounded-xl border border-border/60 bg-background/60 hover:border-primary/30 hover:bg-primary/5 transition-all duration-500 hover-lift"
                  >
                    <div className="flex items-center gap-3">
                      <span className="relative z-10 grid size-11 place-items-center rounded-full border border-primary/15 bg-primary/10 text-primary shadow-sm shadow-primary/20 transition-all duration-500 group-hover:scale-110 group-hover:ring-primary/30">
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
                    <Badge key={`${skill}-${index}`} variant="secondary" className="text-[11px]">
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
              <Card className="relative overflow-hidden border-primary/15 glass-panel-adaptive">
                <div className="surface-grid absolute inset-0 opacity-40" aria-hidden />
                <CardContent className="relative space-y-6 p-6 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-16 place-items-center rounded-2xl bg-primary font-display text-xl font-bold text-primary-foreground shadow-lg ring-1 ring-primary/20">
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
                      <Badge key={skill} variant="secondary" className="text-[11px]">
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
                          className="transition-colors hover:text-primary"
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
