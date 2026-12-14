import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { Button, Section } from '@buonvino/react'
import { WideContainer as Container } from '@/components/site/wide-container'
import { projects } from '@/config/projects'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { PageHero } from '@/components/marketing/page-hero'
import { ProjectShowcaseCard } from '@/components/marketing/project-showcase-card'
import { CtaBand } from '@/components/marketing/cta-band'
import { SectionHeading } from '@/components/marketing/section-heading'
import { BookShowcase } from '@/components/marketing/book-showcase'

export const metadata: Metadata = {
  title: 'Progetti e contributi',
  description:
    'Progetti open source, design di interfaccia e il libro Trappole di Pixel di Giuliano Buonvino, con collegamenti alle fonti pubbliche.',
  alternates: { canonical: '/portfolio' },
}

export default function PortfolioPage() {
  return (
    <>
      <PageHero
        align="center"
        eyebrow="Portfolio"
        title="Progetti e contributi verificabili"
        description="Una selezione di progetti open source e design di interfaccia. Le schede descrivono il contesto, il contributo e i limiti, con link diretti alle fonti."
        breadcrumb={<Breadcrumb />}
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
        <Container className="space-y-8 sm:space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
            <div>
              <p className="eyebrow">Lavori pubblici</p>
              <h2 className="mt-2 text-[clamp(1.6rem,2.6vw,2.2rem)]">
                Software, community e interfacce
              </h2>
            </div>
            <p className="text-sm text-muted-foreground">{projects.length} progetti selezionati</p>
          </div>

          <div className="tv-grid-4 grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2 2xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectShowcaseCard key={project.slug} project={project} />
            ))}
          </div>

          <div className="flex items-start gap-3 rounded-2xl border bg-muted/25 p-5 text-sm text-muted-foreground">
            <MessageCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <p>
              Le schede distinguono contributi individuali e progetti collaborativi. Imperial è un
              progetto alpha, non pronto per uso operativo. Per discutere un’esigenza reale,{' '}
              <Link
                href="/contatti"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                scrivimi
              </Link>
              .
            </p>
          </div>
        </Container>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Container className="space-y-6">
          <SectionHeading
            eyebrow="Pubblicazione"
            title="Trappole di Pixel"
            description="Un libro sul design manipolativo, i suoi effetti e gli strumenti per difendersi."
          />
          <BookShowcase />
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand
            title="Il prossimo progetto può essere il tuo"
            description="Raccontami cosa vuoi costruire: ti dico con onestà se posso aiutarti e da dove partire."
          />
        </Container>
      </Section>
    </>
  )
}
