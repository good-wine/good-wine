import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import { resolveLocale } from '@/i18n/routing'
import { buildPublicMetadata } from '@/lib/seo'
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
import { getSkillGroups } from '@/config/skills'
import { isProductionSite } from '@/lib/runtime'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { PageHero } from '@/components/marketing/page-hero'
import { SectionHeading } from '@/components/marketing/section-heading'
import { CtaBand } from '@/components/marketing/cta-band'
import { BookShowcase } from '@/components/marketing/book-showcase'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'chi-sono' })
  return buildPublicMetadata({
    title: t('meta-title'),
    description: t('meta-description'),
    path: '/chi-sono',
    locale: resolveLocale(locale),
  })
}

const principles = [
  {
    title: 'principio-1-title',
    text: 'principio-1-text',
  },
  {
    title: 'principio-2-title',
    text: 'principio-2-text',
  },
  {
    title: 'principio-3-title',
    text: 'principio-3-text',
  },
]

const skillIcons = [Code2, Server, Database, Cloud, CreditCard, Workflow]

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const currentLocale = resolveLocale(locale)
  const production = isProductionSite()
  const t = await getTranslations({ locale, namespace: 'chi-sono' })
  const tCommon = await getTranslations({ locale, namespace: 'common' })
  const skillGroups = getSkillGroups(currentLocale)
  return (
    <>
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('desc')}
        breadcrumb={<Breadcrumb />}
        aside={
          <Card className="overflow-hidden border-primary/20 bg-card/90 shadow-soft backdrop-blur">
            <div className="relative h-24 overflow-hidden bg-gradient-to-br from-[#7A3446] via-[#4A1E2F] to-[#241017]">
              <div
                className="absolute inset-0 opacity-15 [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:28px_28px]"
                aria-hidden
              />
              <span className="absolute bottom-3 left-5 text-[10px] font-semibold tracking-[0.18em] text-white/80 uppercase">
                {t('freelance-italia')}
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

              <StatusBadge
                status="success"
                label={tCommon('disponibilita')}
                showDot
                className="text-emerald-700 dark:text-emerald-300"
              />

              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Globe2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="font-semibold">{t('dove-lavoro')}</p>
                    <p className="text-muted-foreground">{t('dove-lavoro-desc')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <p className="font-semibold">{t('risposta')}</p>
                    <p className="text-muted-foreground">{t('risposta-desc')}</p>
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
          {production ? (
            <a href={`mailto:${site.email}`}>
              {t('parliamo-progetto')}
              <ArrowRight className="size-4" />
            </a>
          ) : (
            <Link href={`/${locale}/contatti`}>
              {t('parliamo-progetto')}
              <ArrowRight className="size-4" />
            </Link>
          )}
        </Button>
        {!production && (
          <Button asChild variant="outline" size="lg">
            <Link href={`/${locale}/servizi`}>{t('vedi-servizi')}</Link>
          </Button>
        )}
      </PageHero>

      <Section spacing="lg">
        <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div id="approccio" className="scroll-mt-24">
            <SectionHeading
              eyebrow={t('approccio')}
              title={t('approccio-title')}
              description={t('approccio-desc')}
            />
          </div>
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>{t('prima-contesto')}</p>
            <p>{t('decisioni-coerenti')}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                [t('analisi'), t('analisi-desc')],
                [t('costruzione'), t('costruzione-desc')],
                [t('continua'), t('continua-desc')],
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
              eyebrow={t('competenze')}
              title={t('competenze-title')}
              description={t('competenze-desc')}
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
              eyebrow={t('principi')}
              title={t('principi-title')}
              description={t('principi-desc')}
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
                    <h3 className="font-display text-lg font-bold">{t(principle.title)}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t(principle.text)}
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
              eyebrow={t('libro')}
              title={t('libro-title')}
              description={t('libro-desc')}
            />
          </div>
          <BookShowcase locale={currentLocale} />
        </Container>
      </Section>

      <Section spacing="lg" className="border-y bg-muted/25">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div id="percorso" className="scroll-mt-24">
            <SectionHeading
              eyebrow={t('percorso')}
              title={t('percorso-title')}
              description={t('percorso-desc')}
            />
          </div>
          <Timeline>
            <TimelineItem title={t('oggi-title')} date="2024 —">
              {t('oggi-desc')}
            </TimelineItem>
            <TimelineItem title={t('team-title')} date="2022 — 2024">
              {t('team-desc')}
            </TimelineItem>
            <TimelineItem title={t('web-title')} date="2020 — 2022">
              {t('web-desc')}
            </TimelineItem>
          </Timeline>
        </Container>
      </Section>

      <Section spacing="lg">
        <Container className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: MapPin,
              title: t('dove-lavoro-card'),
              text: t('dove-lavoro-card-desc', { city: site.city }),
            },
            {
              icon: ShieldCheck,
              title: t('come-lavoro-card'),
              text: t('come-lavoro-card-desc'),
            },
            {
              icon: LayoutDashboard,
              title: t('cosa-trovi-card'),
              text: t('cosa-trovi-card-desc'),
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
          <CtaBand title={t('cta-title')} description={t('cta-desc')} />
        </Container>
      </Section>
    </>
  )
}
