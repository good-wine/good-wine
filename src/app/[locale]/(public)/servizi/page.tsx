import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedAlternates } from '@/i18n/seo'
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
import { JsonLd } from '@/components/site/json-ld'
import { WideContainer as Container } from '@/components/site/wide-container'
import { getServices } from '@/config/catalog'
import { getNonce } from '@/lib/csp'
import { locales, resolveLocale } from '@/i18n/routing'
import { isProductionSite } from '@/lib/runtime'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { PageHero } from '@/components/marketing/page-hero'
import { SectionHeading } from '@/components/marketing/section-heading'
import { ServiceCard } from '@/components/marketing/service-card'
import { CtaBand } from '@/components/marketing/cta-band'

const faqs = [
  {
    question: 'faq-q1',
    answer: 'faq-a1',
  },
  {
    question: 'faq-q2',
    answer: 'faq-a2',
  },
  {
    question: 'faq-q3',
    answer: 'faq-a3',
  },
  {
    question: 'faq-q4',
    answer: 'faq-a4',
  },
  {
    question: 'faq-q5',
    answer: 'faq-a5',
  },
]

const included = ['risposta-1-giorno', 'perimetro-costi', 'codice-documentazione']

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'servizi' })
  return {
    title: t('meta-title'),
    description: t('meta-description'),
    alternates: localizedAlternates(resolveLocale(locale), '/servizi'),
  }
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  if (isProductionSite()) notFound()
  const { locale } = await params
  const currentLocale = resolveLocale(locale)
  const t = await getTranslations({ locale, namespace: 'servizi' })
  const nonce = await getNonce()
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: t(faq.question),
      acceptedAnswer: {
        '@type': 'Answer',
        text: t(faq.answer),
      },
    })),
  }
  return (
    <>
      <JsonLd id="servizi-faq" data={faqJsonLd} nonce={nonce} />
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
        breadcrumb={<Breadcrumb />}
        aside={
          <Card className="border-primary/20 bg-card/80 backdrop-blur">
            <CardContent className="space-y-4 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MessageCircle className="size-4 text-primary" aria-hidden />
                {t('come-nasce-preventivo')}
              </div>
              <ol className="space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-3">
                  <span className="font-display text-xs font-semibold text-primary">01</span>
                  {t('passo-1')}
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-xs font-semibold text-primary">02</span>
                  {t('passo-2')}
                </li>
                <li className="flex gap-3">
                  <span className="font-display text-xs font-semibold text-primary">03</span>
                  {t('passo-3')}
                </li>
              </ol>
            </CardContent>
          </Card>
        }
      >
        <Button asChild size="lg">
          <Link href={`/${locale}/contatti`}>
            {t('prenota-call')}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href={`/${locale}/servizi#faq`}>{t('leggi-domande')}</Link>
        </Button>
      </PageHero>

      <Section spacing="lg">
        <Container className="space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow={t('catalogo')}
              title={t('scegli-partenza')}
              description={t('catalogo-desc')}
            />
            <Button asChild variant="outline" className="shrink-0">
              <Link href={`/${locale}/contatti`}>
                {t('non-sa-da-dove-partire')}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>

          <div className="tv-grid-4 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
            {getServices(currentLocale).map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>

          <div className="grid gap-4 rounded-2xl border bg-muted/30 p-5 sm:grid-cols-3 sm:gap-6 sm:p-6">
            {included.map((item) => (
              <p key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {t(item)}
              </p>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">{t('prezzi-nota')}</p>
        </Container>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div id="faq" className="scroll-mt-24">
            <SectionHeading eyebrow={t('faq')} title={t('faq-title')} description={t('faq-desc')} />
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger className="text-left text-base">
                  {t(faq.question)}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {t(faq.answer)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand title={t('cta-title')} description={t('cta-desc')} />
        </Container>
      </Section>
    </>
  )
}
