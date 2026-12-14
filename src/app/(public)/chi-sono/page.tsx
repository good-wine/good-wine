import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Clock3,
  Cloud,
  Code2,
  CreditCard,
  Database,
  Globe2,
  LayoutDashboard,
  MapPin,
  Server,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Section,
  StatusBadge,
  Timeline,
  TimelineItem,
} from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { site } from '@/config/site'
import { skillGroups } from '@/config/skills'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { PageHero } from '@/components/marketing/page-hero'
import { SectionHeading } from '@/components/marketing/section-heading'
import { CtaBand } from '@/components/marketing/cta-band'
import { BookShowcase } from '@/components/marketing/book-showcase'

export const metadata: Metadata = {
  title: 'Chi sono',
  description:
    'Giuliano Buonvino, Full Stack Developer e autore di Trappole di Pixel. Sviluppo software e soluzioni digitali, con attenzione alla qualità, alla sicurezza e alla comprensibilità del prodotto.',
  alternates: { canonical: '/chi-sono' },
}

const principles = [
  {
    title: 'Chiarezza prima di tutto',
    text: 'Se una scelta tecnica non riesco a spiegarla in modo comprensibile, probabilmente non è la scelta giusta per il cliente.',
  },
  {
    title: 'Responsabilità',
    text: 'Lavoro con partita IVA, preventivi scritti e tempi definiti. So cosa significa rispondere di un risultato, non solo di un task.',
  },
  {
    title: 'Semplicità sostenibile',
    text: 'Preferisco soluzioni che il progetto può mantenere nel tempo, anche quando il team cambia o le priorità si spostano.',
  },
]

const skillIcons = [Code2, Server, Database, Cloud, CreditCard, Workflow]

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Chi sono"
        title="Un interlocutore unico, dal problema al deploy."
        description="Mi chiamo Giuliano Buonvino e sono un Full Stack Developer libero professionista. Progetto e sviluppo software e soluzioni digitali per aziende e professionisti, con particolare attenzione alla solidità, alla comprensibilità e alla manutenibilità del prodotto."
        breadcrumb={<Breadcrumb />}
        aside={
          <Card className="overflow-hidden border-primary/20 bg-card/90 shadow-soft backdrop-blur">
            <div className="relative h-24 overflow-hidden bg-gradient-to-br from-[#7A3446] via-[#4A1E2F] to-[#241017]">
              <div
                className="absolute inset-0 opacity-15 [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:28px_28px]"
                aria-hidden
              />
              <span className="absolute bottom-3 left-5 text-[10px] font-semibold tracking-[0.18em] text-white/80 uppercase">
                Freelance · Italia
              </span>
            </div>
            <div className="space-y-4 p-5 pt-0 sm:p-6 sm:pt-0">
              <div className="-mt-8 flex items-end gap-3">
                <span className="font-display flex size-16 shrink-0 items-center justify-center rounded-2xl border-4 border-card bg-primary text-xl font-bold text-primary-foreground shadow-md">
                  {site.monogram}
                </span>
                <div className="pb-1">
                  <p className="font-display text-lg leading-tight font-bold">{site.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {site.role} · {site.city}
                  </p>
                </div>
              </div>

              <StatusBadge status="success" label={site.availability.label} showDot />

              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Globe2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="font-semibold">Dove lavoro</p>
                    <p className="text-muted-foreground">Da remoto, clienti in tutta Italia</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="font-semibold">Risposta</p>
                    <p className="text-muted-foreground">Entro 1 giorno lavorativo</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 border-t pt-4">
                {['Full stack', 'Next.js', 'TypeScript', 'PostgreSQL', 'Deploy'].map((skill) => (
                  <Badge key={skill} variant="outline" className="font-medium">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        }
      >
        <Button asChild size="lg">
          <Link href="/contatti">
            Parliamo del tuo progetto
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/servizi">Vedi i servizi</Link>
        </Button>
      </PageHero>

      <Section spacing="lg">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div id="approccio" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Il mio approccio"
              title="Prima il contesto, poi il codice"
              description="Lavoro su tutta la catena: interfaccia, API, database, integrazioni e messa online. Così le decisioni restano coerenti e non si creano vuoti tra prodotto e produzione."
            />
          </div>
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Prima di scrivere codice mi interessa capire il contesto: chi userà il prodotto, quali
              vincoli ci sono, cosa succede se qualcosa va storto. Il codice è una conseguenza delle
              decisioni, non il punto di partenza.
            </p>
            <p>
              Questo approccio mi permette di prendere decisioni coerenti su tutta la catena e di
              non lasciare “buchi” tra chi disegna il prodotto e chi lo mette in produzione. Il
              risultato è un prodotto più semplice da usare, da mantenere e da far crescere.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ['Analisi', 'Obiettivi, vincoli e casi limite.'],
                ['Costruzione', 'Iterazioni brevi e verificabili.'],
                ['Continuità', 'Codice e documentazione tuoi.'],
              ].map(([title, text], index) => (
                <div key={title} className="rounded-xl border bg-muted/20 p-4">
                  <p className="font-display text-xs font-semibold text-primary">
                    {String(index + 1).padStart(2, '0')}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Container className="space-y-10">
          <div id="competenze" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Competenze"
              title="Le tecnologie che uso, con criterio"
              description="Non elenco tutto ciò che esiste: indico ciò su cui posso lavorare con sicurezza e continuità."
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            {skillGroups.map((group, index) => {
              const Icon = skillIcons[index] ?? Code2
              return (
                <Card key={group.title} className="border-border/80 bg-background/80">
                  <CardHeader>
                    <span className="flex size-10 items-center justify-center rounded-xl border bg-primary/5 text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <CardTitle className="text-lg">{group.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {group.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 border-t pt-4">
                      {group.items.map((item) => (
                        <Badge
                          key={item}
                          variant="secondary"
                          className="h-5 px-2 text-[11px] font-medium sm:text-xs"
                        >
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </Container>
      </Section>

      <Section spacing="lg">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div id="principi" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Come ragiono"
              title="Tre principi che tengo fermi"
              description="Sono il filtro che uso quando devo scegliere tra due strade tecniche."
            />
          </div>
          <div className="space-y-4">
            {principles.map((principle, index) => (
              <Card key={principle.title} className="border-border/80 bg-card/80">
                <CardContent className="flex gap-4 p-5">
                  <span className="font-display mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border bg-primary/5 text-xs font-semibold text-primary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display text-lg font-bold">{principle.title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {principle.text}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section spacing="lg">
        <Container className="space-y-6">
          <div id="libro" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Libro"
              title="Un'inchiesta sul lato oscuro del web design"
              description="Oltre allo sviluppo software, ho scritto un libro sui pattern manipolativi e su come riconoscerli e contrastarli."
            />
          </div>
          <BookShowcase />
        </Container>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div id="percorso" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Percorso"
              title="Un modo di lavorare costruito sul campo"
              description="Esperienze, ruoli e responsabilità che hanno dato forma al mio modo di lavorare."
            />
          </div>
          <Timeline>
            <TimelineItem title="Oggi · Libero professionista" date="2024 —">
              Sviluppo prodotti web per clienti B2B e B2C, dalla consulenza al deploy. Gestisco
              progetti, preventivi e relazione diretta con il cliente.
            </TimelineItem>
            <TimelineItem title="Full Stack Developer in team di prodotto" date="2022 — 2024">
              Lavoro su applicazioni SaaS, API e dashboard interne, con attenzione a performance,
              accessibilità e qualità del codice.
            </TimelineItem>
            <TimelineItem title="Sviluppo web e integrazioni" date="2020 — 2022">
              Realizzazione di siti, gestionali e integrazioni con servizi esterni per PMI e studi
              professionali.
            </TimelineItem>
          </Timeline>
        </Container>
      </Section>

      <Section spacing="lg">
        <Container className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: MapPin,
              title: 'Dove lavoro',
              text: `Da remoto, con clienti in tutta Italia. Base a ${site.city}.`,
            },
            {
              icon: ShieldCheck,
              title: 'Come lavoro',
              text: 'Partita IVA, preventivo scritto e fatturazione tracciata.',
            },
            {
              icon: LayoutDashboard,
              title: 'Cosa trovi qui',
              text: 'Servizi chiari, casi studio e un blog con note di lavoro.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl border bg-card/80 p-5"
            >
              <item.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </div>
          ))}
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand
            title="Vuoi capire se sono la persona giusta?"
            description="Una call di trenta minuti è sufficiente per capirlo insieme, senza impegno."
          />
        </Container>
      </Section>
    </>
  )
}
