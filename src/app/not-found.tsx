import Link from 'next/link'
import { ArrowRight, Home, LifeBuoy } from 'lucide-react'
import { Button, PageShell, Section } from '@buonvino/react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WideContainer as Container } from '@/components/site/wide-container'

export default function NotFound() {
  return (
    <PageShell header={<SiteHeader />} footer={<SiteFooter />}>
      <div id="contenuto">
        <Section spacing="lg" className="relative isolate overflow-hidden">
          <div className="hero-glow absolute inset-0 -z-10" aria-hidden />
          <div className="surface-grid absolute inset-0 -z-10 opacity-50" aria-hidden />
          <Container className="relative flex min-h-[60vh] flex-col items-center justify-center py-10 text-center">
            <p className="font-display text-[clamp(5rem,16vw,9rem)] leading-none font-bold tracking-tighter text-primary/15">
              404
            </p>
            <p className="eyebrow justify-center">Pagina non trovata</p>
            <h1 className="mt-3 max-w-2xl text-balance text-[clamp(2rem,4vw,3rem)]">
              Questa pagina non esiste, o si è spostata.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Nessun problema: torna alla home, guarda i servizi o raccontami cosa stavi cercando.
              Se hai seguito un link interno, segnalamelo e lo sistemo.
            </p>
            <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <Button asChild size="lg">
                <Link href="/">
                  <Home className="size-4" />
                  Torna alla home
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/servizi">
                  Vedi i servizi
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link href="/contatti">
                  <LifeBuoy className="size-4" />
                  Segnala il problema
                </Link>
              </Button>
            </div>
          </Container>
        </Section>
      </div>
    </PageShell>
  )
}
