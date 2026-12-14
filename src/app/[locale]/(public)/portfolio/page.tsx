import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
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

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'portfolio' })
  return {
    title: t('meta-title'),
    description: t('meta-description'),
    alternates: { canonical: `/${locale}/portfolio` },
  }
}

export default async function PortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'portfolio' })
  return (
    <>
      <PageHero
        align="center"
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('desc')}
        breadcrumb={<Breadcrumb />}
      >
        <Button asChild size="lg">
          <Link href={`/${locale}/contatti`}>
            {t('parliamo-progetto-similare')}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href={`/${locale}/servizi`}>
            {t('vedi-i-servizi')}
          </Link>
        </Button>
      </PageHero>

      <Section spacing="lg">
        <Container className="space-y-8 sm:space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
            <div>
              <p className="eyebrow">{t('lavori-pubblici')}</p>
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
                href={`/${locale}/contatti`}
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                {t('scrivimi')}
              </Link>
              .
            </p>
          </div>
        </Container>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Container className="space-y-6">
          <SectionHeading
            eyebrow={t('pubblicazione')}
            title={t('libro-title')}
            description={t('libro-desc')}
          />
          <BookShowcase />
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand
            title={t('cta-title')}
            description={t('cta-desc')}
          />
        </Container>
      </Section>
    </>
  )
}