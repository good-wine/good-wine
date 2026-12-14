import type { Metadata } from 'next'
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
import { site } from '@/config/site'
import { services } from '@/config/catalog'
import { projects } from '@/config/projects'
import { skillGroups } from '@/config/skills'
import { getAllPosts, formatPostDate } from '@/lib/blog'
import { SectionHeading } from '@/components/marketing/section-heading'
import { ServiceCard } from '@/components/marketing/service-card'
import { ProjectShowcaseCard } from '@/components/marketing/project-showcase-card'
import { CtaBand } from '@/components/marketing/cta-band'
import { Reveal } from '@/components/ui/reveal'

export const metadata: Metadata = {
  title: `${site.name} — Full Stack Developer`,
  description:
    'Sviluppo software e soluzioni digitali su misura per aziende e professionisti. Analisi, progettazione e rilascio, con perimetro e priorità condivisi.',
  alternates: { canonical: '/' },
}

const processSteps = [
  {
    icon: Sparkles,
    title: 'Capire',
    text: 'Definiamo obiettivo, utenti, vincoli e strumenti già in uso. La proposta parte dal contesto, non da un pacchetto standard.',
  },
  {
    icon: Workflow,
    title: 'Progettare',
    text: 'Concordiamo priorità e perimetro del primo rilascio, rendendo esplicite le scelte tecniche e cosa resta fuori.',
  },
  {
    icon: Code2,
    title: 'Costruire',
    text: 'Procediamo per iterazioni verificabili, con test e aggiornamenti sul lavoro svolto per correggere la rotta in tempo.',
  },
  {
    icon: Gauge,
    title: 'Mettere online',
    text: 'Prepariamo il rilascio e la documentazione operativa, così sai come è composto il prodotto e come proseguirne la gestione.',
  },
]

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

const trustItems = [
  'Risposta entro 1 giorno lavorativo',
  'Perimetro e costi per iscritto prima di partire',
  'Codice e documentazione consegnati al cliente',
]

function HeroVisual() {
  const bars = [38, 52, 44, 66, 58, 78, 70, 88, 64, 76, 86, 94]
  const stats = [
    { label: 'Uptime', value: '—' },
    { label: 'Build', value: '—' },
    { label: 'Test', value: '—' },
  ]
  const sidebarItems = [LayoutDashboard, CalendarClock, Users, Database, Settings]
  const healthRows = [
    { icon: Server, label: 'API', value: 'Esempio' },
    { icon: Database, label: 'Database', value: 'Esempio' },
    { icon: ShieldCheck, label: 'Deploy', value: 'Esempio' },
  ]

  return (
    <div className="relative mx-auto w-full max-w-[540px] lg:max-w-[44rem]" aria-hidden>
      <div className="absolute -inset-8 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/20 via-accent/10 to-transparent blur-3xl" />

      <div className="absolute -top-4 -right-3 z-20 hidden items-center gap-2 rounded-full border bg-background/90 px-3 py-1.5 text-xs font-medium shadow-soft backdrop-blur sm:flex">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500/50" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        Prototipo UI
      </div>

      <Card className="overflow-hidden border-primary/15 glass-panel-adaptive shadow-lg shadow-primary/10">
        <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2.5 sm:px-4">
          <span className="flex gap-1.5">
            <span className="size-2 rounded-full bg-destructive/60" />
            <span className="size-2 rounded-full bg-accent/80" />
            <span className="size-2 rounded-full bg-emerald-500/70" />
          </span>
          <span className="mx-auto flex items-center gap-1.5 rounded-md border bg-background/70 px-2.5 py-1 text-[10px] text-muted-foreground">
            <Lock className="size-2.5" aria-hidden />
            goodwine.click/dashboard
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Demo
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
                <p className="text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                  Area cliente · esempio
                </p>
                <p className="font-display text-base font-bold sm:text-lg">Riepilogo attività</p>
              </div>
              <span className="shrink-0 rounded-full border bg-background px-2 py-1 text-[9px] text-muted-foreground">
                Dati illustrativi
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border bg-background/70 px-2.5 py-2">
                  <p className="text-[9px] tracking-wide text-muted-foreground uppercase">
                    {stat.label}
                  </p>
                  <p className="font-display text-sm font-bold sm:text-base">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border bg-background/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold sm:text-xs">Grafico dimostrativo</p>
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
              <div className="mt-2 flex justify-between text-[8px] text-muted-foreground sm:text-[9px]">
                <span>Lun</span>
                <span>Mer</span>
                <span>Ven</span>
                <span>Dom</span>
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
                  <span className="flex items-center gap-1 text-[9px] text-emerald-600 dark:text-emerald-400 sm:text-[10px]">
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
          <p className="text-[9px] tracking-wide text-muted-foreground uppercase">Anteprima</p>
          <p className="font-display text-sm font-bold">UI demo</p>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const featuredServices = services.filter((service) => service.featured).slice(0, 4)
  const featuredProjects = projects.slice(0, 3)
  const posts = getAllPosts().slice(0, 3)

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
              <StatusBadge status="success" label={site.availability.label} showDot />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
                <MapPin className="size-3.5 text-primary" aria-hidden />
                Cervia · Italia
              </span>
            </div>

            <div className="space-y-4 sm:space-y-5">
              <p className="eyebrow">Full Stack Developer · Freelance</p>
              <h1 className="max-w-[16ch] text-balance">
                Dal problema al <span className="text-gradient">prodotto software.</span>
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                Progetto e sviluppo software e soluzioni digitali per aziende e professionisti,
                dall’analisi al rilascio.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="group h-12 px-6 text-base shadow-lg shadow-primary/20"
              >
                <Link href="/contatti">
                  Raccontami il progetto
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-12 border-border/80 bg-background/60 px-6 text-base backdrop-blur hover:bg-background"
              >
                <Link href="/servizi">
                  Esplora i servizi
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>

            <ul className="grid gap-3 pt-1 text-sm text-muted-foreground sm:grid-cols-3">
              {trustItems.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal once className="hidden lg:block">
            <HeroVisual />
          </Reveal>
        </Container>

        <div className="border-t bg-background/60 backdrop-blur">
          <Container className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:gap-6">
            <p className="shrink-0 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Stack quotidiano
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

      <Section spacing="lg">
        <Reveal once>
          <Container className="space-y-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow="Servizi"
                title="Un modo chiaro di lavorare insieme"
                description="Puoi partire da una call gratuita, da un pacchetto definito o da un monte ore. Ogni servizio ha prezzo, durata e risultati attesi espliciti."
              />
              <Button asChild variant="outline" className="self-start md:self-auto">
                <Link href="/servizi">
                  Tutti i servizi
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
              Prezzi indicativi IVA inclusa. Per i progetti su misura il preventivo arriva dopo la
              chat conoscitiva gratuita, in base a scope e tempi.
            </p>
          </Container>
        </Reveal>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Reveal once>
          <Container className="space-y-10">
            <SectionHeading
              eyebrow="Metodo"
              title="Meno sorprese, più decisioni condivise"
              description="Un percorso semplice, pensato per chi non vuole seguire ogni dettaglio tecnico ma vuole sapere sempre a che punto siamo."
            />

            <div className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div
                className="absolute top-8 right-0 left-0 hidden h-[1px] bg-gradient-to-r from-transparent via-border to-transparent lg:block"
                aria-hidden
              />
              {processSteps.map((step, index) => (
                <div
                  key={step.title}
                  className="group relative space-y-4 p-5 rounded-xl border border-border/60 bg-background/60 hover:border-primary/30 hover:bg-primary/5 transition-all duration-500 hover-lift"
                >
                  <div className="flex items-center gap-3">
                    <span className="relative z-10 grid size-11 place-items-center rounded-full border border-primary/15 bg-primary/10 text-primary shadow-sm shadow-primary/20 transition-all duration-500 group-hover:scale-110 group-hover:ring-primary/30">
                      <step.icon className="size-5" aria-hidden />
                    </span>
                    <span className="font-mono text-xs tracking-wider text-muted-foreground">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              ))}
            </div>
          </Container>
        </Reveal>
      </Section>

      <Section spacing="lg">
        <Reveal once>
          <Container className="space-y-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow="Portfolio"
                title="Progetti, contributi e sistemi di design"
                description="Lavori open source, contributi documentati e design di interfaccia. Ogni scheda rimanda alle fonti pubbliche e distingue il lavoro individuale da quello collaborativo."
              />
              <Button asChild variant="outline" className="self-start md:self-auto">
                <Link href="/portfolio">
                  Vedi tutti i progetti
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
                eyebrow="Chi sono"
                title="Un referente tecnico, dall’analisi al rilascio"
                description="Sono Giuliano Buonvino, Full Stack Developer con partita IVA. Affianco aziende e professionisti che vogliono trasformare un processo o un’idea in uno strumento web, seguendo le decisioni tra interfaccia, dati e produzione."
              />
              <p className="max-w-xl leading-relaxed text-muted-foreground">
                Parto da obiettivi e vincoli, poi definiamo priorità e tecnologie. Così ogni scelta
                resta legata a ciò che il prodotto deve fare e a chi dovrà mantenerlo.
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
                <Link href="/chi-sono">
                  Conosci il mio percorso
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
                      Freelance · Italia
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
                      Lavoro da remoto, in tutta Italia
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Clock3 className="size-4 shrink-0 text-primary" aria-hidden />
                      Risposta entro 1 giorno lavorativo
                    </p>
                    <p className="flex items-center gap-2.5">
                      <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
                      Preventivo scritto, fatturazione tracciata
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
                  eyebrow="Blog"
                  title="Note dal lavoro"
                  description="Riflessioni su stack, processo e dettagli che fanno la differenza in produzione."
                />
                <Button asChild variant="outline" className="self-start md:self-auto">
                  <Link href="/blog">
                    Tutti gli articoli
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
                        <span>{formatPostDate(post.date)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="size-3.5" aria-hidden />
                          {post.readingMinutes} min
                        </span>
                      </div>
                      <CardTitle className="text-lg leading-snug">
                        <Link
                          href={`/blog/${post.slug}`}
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
                      <Link href={`/blog/${post.slug}`} className="link-arrow text-sm">
                        Leggi l’articolo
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

      <Section spacing="md">
        <Container>
          <CtaBand />
        </Container>
      </Section>
    </>
  )
}
