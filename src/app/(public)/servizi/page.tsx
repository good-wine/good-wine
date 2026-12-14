import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Check, MessageCircle } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Card,
  CardContent,
  Section,
} from '@buonvino/react'
import { WideContainer as Container } from '@/components/site/wide-container'
import { services } from '@/config/catalog'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { PageHero } from '@/components/marketing/page-hero'
import { SectionHeading } from '@/components/marketing/section-heading'
import { ServiceCard } from '@/components/marketing/service-card'
import { CtaBand } from '@/components/marketing/cta-band'

export const metadata: Metadata = {
  title: 'Servizi di sviluppo web',
  description:
    'Consulenza, sviluppo a ore, sprint e audit per siti e applicazioni web. Prezzi, deliverable e condizioni sono descritti prima di iniziare.',
  alternates: { canonical: '/servizi' },
}

const faqs = [
  {
    question: 'I prezzi sono definitivi?',
    answer:
      'I prezzi indicati sono di listino e servono a orientarsi. Per i progetti su misura il preventivo viene definito dopo la chat conoscitiva, in base a scope, tempi e complessità. IVA inclusa.',
  },
  {
    question: 'Cosa succede se il progetto cambia?',
    answer:
      'Le modifiche fuori dallo scope concordato vengono gestite con un preventivo separato. In questo modo sai sempre cosa stai pagando e perché.',
  },
  {
    question: 'Lavori anche con aziende?',
    answer:
      'Sì. Per le aziende ci sono condizioni dedicate e la possibilità di concordare più attività o più persone coinvolte. Scrivimi dalla pagina contatti per definire l’accordo.',
  },
  {
    question: 'Come funzionano i pagamenti?',
    answer:
      'I servizi a pacchetto si pagano online al momento della conferma. Appuntamenti e consulenze vengono fatturati dopo il servizio, con i dati che mi fornisci. Prima di iniziare ricevi sempre importo e condizioni per iscritto.',
  },
  {
    question: 'Posso annullare o spostare un appuntamento?',
    answer:
      'Sì, fino a 24 ore prima dell’appuntamento. Se manca meno tempo, scrivimi: valuto caso per caso e, quando possibile, troviamo una nuova data.',
  },
]

const included = [
  'Preventivo scritto prima di iniziare',
  'Codice, documentazione e ambienti tuoi',
  'Un solo interlocutore, dal brief al deploy',
]

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Servizi"
        title="Un percorso chiaro per portare online il tuo prodotto"
        description="Scegli una consulenza, un intervento definito o uno sprint di sviluppo. Per ogni servizio trovi prezzo, cosa include e come si svolge; per il su misura, definiamo insieme perimetro e tempi."
        breadcrumb={<Breadcrumb />}
        aside={
          <Card className="border-primary/20 bg-card/80 backdrop-blur">
            <CardContent className="space-y-4 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MessageCircle className="size-4 text-primary" aria-hidden />
                Come nasce un preventivo
              </div>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-3">
                  <span className="font-display text-xs font-semibold text-primary">01</span>
                  Call gratuita per capire obiettivo e vincoli.
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-xs font-semibold text-primary">02</span>
                  Scope, tempi e stima condivisi per iscritto.
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-xs font-semibold text-primary">03</span>
                  Partiamo solo quando tutto è chiaro.
                </li>
              </ol>
            </CardContent>
          </Card>
        }
      >
        <Button asChild size="lg">
          <Link href="/contatti">
            Prenota una call gratuita
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="#faq">Leggi le domande frequenti</Link>
        </Button>
      </PageHero>

      <Section spacing="lg">
        <Container className="space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Catalogo"
              title="Scegli il punto di partenza"
              description="Ogni servizio ha prezzo, durata e risultati attesi espliciti. Se non sai quale scegliere, la chat conoscitiva serve proprio a questo."
            />
            <Button asChild variant="outline" className="shrink-0">
              <Link href="/contatti">
                Non so da dove partire
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="tv-grid-4 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            {services.map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>

          <div className="grid gap-4 rounded-2xl border bg-muted/30 p-5 sm:grid-cols-3 sm:gap-6 sm:p-6">
            {included.map((item) => (
              <p key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {item}
              </p>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Tutti i prezzi sono IVA inclusa e possono variare in base a complessità e tempi. Il
            preventivo definitivo arriva dopo la chat conoscitiva, gratuita e senza impegno.
          </p>
        </Container>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div id="faq" className="scroll-mt-24">
            <SectionHeading
              eyebrow="Domande frequenti"
              title="Le risposte che servono prima di iniziare"
              description="Se manca qualcosa, scrivimi: rispondo entro un giorno lavorativo."
            />
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger className="text-left text-base">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand
            title="Non sai da quale servizio partire?"
            description="La chat conoscitiva è gratuita: capiamo insieme se basta una consulenza, un pacchetto o un progetto su misura."
          />
        </Container>
      </Section>
    </>
  )
}
