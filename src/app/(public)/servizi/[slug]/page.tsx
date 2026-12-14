import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowRight,
  Check,
  Clock3,
  CreditCard,
  FileCheck2,
  MapPin,
  MessageCircle,
} from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, JsonLd, Section } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { formatPrice, getService, priceFor, services } from '@/config/catalog'
import { site } from '@/config/site'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { CtaBand } from '@/components/marketing/cta-band'
import { PageHero } from '@/components/marketing/page-hero'

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return {}
  return {
    title: service.name,
    description: service.shortDescription,
    alternates: { canonical: `/servizi/${service.slug}` },
    openGraph: {
      title: `${service.name} · ${site.name}`,
      description: service.shortDescription,
      url: `/servizi/${service.slug}`,
      images: [{ url: `/servizi/${service.slug}/opengraph-image` }],
    },
  }
}

const kindLabels = {
  appointment: 'Appuntamento',
  hourly: 'A ore',
  project: 'Progetto',
  package: 'Pacchetto',
} as const

const steps = [
  {
    title: 'Scrivimi cosa ti serve',
    description: 'Obiettivo, contesto e vincoli: bastano poche righe per iniziare.',
  },
  {
    title: 'Concordiamo scope e tempi',
    description: 'Ricevi una proposta scritta con attività, tempi e importo.',
  },
  {
    title: 'Lavoriamo con aggiornamenti',
    description: 'Un punto di contatto chiaro e avanzamenti verificabili, senza sorprese.',
  },
  {
    title: 'Consegna e prossimi passi',
    description: 'Materiali, documentazione e indicazioni per continuare in autonomia.',
  },
]

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  const b2c = priceFor(service, 'b2c')
  const b2b = priceFor(service, 'b2b')
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    provider: { '@type': 'Person', name: site.name, url: site.domain },
    areaServed: 'IT',
    offers: {
      '@type': 'Offer',
      price: (b2c / 100).toFixed(2),
      priceCurrency: 'EUR',
      url: `${site.domain}/servizi/${service.slug}`,
    },
  }

  const detailRows = [
    {
      icon: Clock3,
      label:
        service.kind === 'appointment'
          ? `Durata ${service.durationMinutes} minuti`
          : `Quantità da ${service.minQuantity} a ${service.maxQuantity} ${service.unitLabel}`,
    },
    {
      icon: CreditCard,
      label: service.requiresPayment
        ? 'Pagamento online al momento della conferma'
        : 'Fatturazione dopo il servizio',
    },
    { icon: FileCheck2, label: 'Preventivo e condizioni per iscritto' },
  ]

  return (
    <>
      <JsonLd id={`service-${service.slug}`} data={jsonLd} />
      <PageHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              { label: 'Servizi', href: '/servizi' },
              { label: service.name },
            ]}
          />
        }
        eyebrow={`${kindLabels[service.kind]} · Servizio`}
        title={service.name}
        description={service.shortDescription}
        aside={
          <Card className="border-primary/20 bg-card/90 shadow-soft backdrop-blur">
            <CardContent className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="outline">{kindLabels[service.kind]}</Badge>
                {service.requiresPayment && (
                  <span className="text-xs font-medium text-primary">Pagamento online</span>
                )}
              </div>
              {service.atecoCode && (
                <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  <MapPin className="size-3.5" aria-hidden />
                  ATECO {service.atecoCode}
                </div>
              )}

              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {b2c === 0 ? 'Su appuntamento' : 'Investimento'}
                </p>
                <p className="font-display mt-1 text-4xl font-bold tracking-tight">
                  {b2c === 0 ? 'Gratuita' : formatPrice(b2c)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {service.kind === 'appointment'
                    ? `Durata ${service.durationMinutes} minuti · IVA inclusa`
                    : `Per ${service.unitLabel} · IVA inclusa`}
                </p>
              </div>

              {service.b2bPriceCents !== undefined && (
                <div className="rounded-xl border bg-muted/40 p-3 text-sm">
                  <p className="font-semibold">Listino B2B: {formatPrice(b2b)}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Per aziende e partite IVA, condizioni dedicate.
                  </p>
                </div>
              )}

              <div className="space-y-2.5 border-t pt-4 text-sm">
                {detailRows.map((row) => (
                  <p key={row.label} className="flex items-start gap-2 text-muted-foreground">
                    <row.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {row.label}
                  </p>
                ))}
              </div>

              <Button asChild className="w-full" size="lg">
                <Link href={`/contatti?servizio=${service.slug}`}>
                  Richiedi questo servizio
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href={`/dashboard/chat?servizio=${service.slug}`}>
                  <MessageCircle className="size-4" aria-hidden />
                  Richiedi un preventivo in chat
                </Link>
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Risposta entro 1 giorno lavorativo. Nessun impegno.
              </p>
            </CardContent>
          </Card>
        }
      >
        <Button asChild size="lg">
          <Link href={`/contatti?servizio=${service.slug}`}>
            Parliamo del progetto
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="#come-funziona">Come funziona</Link>
        </Button>
      </PageHero>

      <Section spacing="lg">
        <Container className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <Card className="border-border/80 bg-card/80">
            <CardHeader>
              <p className="eyebrow">Cosa ottieni</p>
              <CardTitle level={2} className="text-2xl">
                Risultati concreti, non promesse
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2.5 rounded-xl border bg-muted/20 p-3 text-sm leading-relaxed"
                  >
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div id="come-funziona" className="scroll-mt-24">
            <Card className="h-full border-border/80 bg-card/80">
              <CardHeader>
                <p className="eyebrow">Come funziona</p>
                <CardTitle level={2} className="text-2xl">
                  Un percorso semplice e trasparente
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-4">
                  {steps.map((step, index) => (
                    <li key={step.title} className="flex gap-3">
                      <span className="font-display flex size-8 shrink-0 items-center justify-center rounded-full border bg-primary/5 text-xs font-semibold text-primary">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{step.title}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>

      <Section spacing="md" className="border-t bg-muted/20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 size-5 text-primary" aria-hidden />
              <div>
                <p className="font-display text-lg font-semibold">Hai ancora un dubbio?</p>
                <p className="text-sm text-muted-foreground">
                  Scrivimi: ti rispondo personalmente, senza passare da un form generico.
                </p>
              </div>
            </div>
            <Button asChild variant="outline" className="shrink-0">
              <Link href="/contatti">
                Fai una domanda
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand
            title="Pronto a partire?"
            description="Scrivimi con il servizio che ti interessa: ti rispondo con disponibilità, tempi e prossimi passi."
          />
        </Container>
      </Section>
    </>
  )
}
