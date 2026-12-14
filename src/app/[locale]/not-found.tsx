'use client'

import Link from 'next/link'
import { ArrowRight, Home, LifeBuoy } from 'lucide-react'
import { Button, PageShell, Section } from '@buonvino/react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { WideContainer as Container } from '@/components/site/wide-container'
import { getMessages, Locale } from '@/i18n/messages'
import { useParams } from 'next/navigation'

function t(locale: string, namespace: string, key: string): string {
  const allMessages = getMessages(locale as Locale)
  const messages = allMessages[namespace] ?? {}
  const parts = key.split('.')
  let val: any = messages
  for (const part of parts) {
    val = val?.[part]
  }
  return typeof val === 'string' ? val : key
}

export default function NotFound() {
  const params = useParams()
  const locale = params.locale as string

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
            <p className="eyebrow justify-center">{t(locale, '404', 'subtitle')}</p>
            <h1 className="mt-3 max-w-2xl text-balance text-[clamp(2rem,4vw,3rem)]">
              {t(locale, '404', 'title')}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              {t(locale, '404', 'desc')}
            </p>
            <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <Button asChild size="lg">
                <Link href={`/${locale}`}>
                  <Home className="size-4" />
                  {t(locale, '404', 'torna-home')}
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href={`/${locale}/servizi`}>
                  {t(locale, '404', 'vedi-servizi')}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg">
                <Link href={`/${locale}/contatti`}>
                  <LifeBuoy className="size-4" />
                  {t(locale, '404', 'segnala-problema')}
                </Link>
              </Button>
            </div>
          </Container>
        </Section>
      </div>
    </PageShell>
  )
}