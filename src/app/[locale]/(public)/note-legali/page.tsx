import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import Link from 'next/link'
import { Section } from '@buonvino/react'
import { WideContainer as Container } from '@/components/site/wide-container'
import {
  hasPlaceholderPec,
  hasPlaceholderTaxCode,
  hasPlaceholderVat,
  hasPublicTaxCode,
  site,
} from '@/config/site'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal' })
  return {
    title: t('legal.note-legali'),
    description:
      'Informazioni sul titolare del sito, proprietà intellettuale, link e legge applicabile.',
    alternates: { canonical: `/${locale}/note-legali` },
  }
}

export default async function LegalNotesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal' })
  return (
    <Section spacing="lg">
      <Container className="max-w-3xl">
        <article className="prose-buonvino">
          <p className="eyebrow">{t('legal.note-legali')}</p>
          <h1>Note legali</h1>

          <h2>Titolare del sito</h2>
          <p>
            {site.legalName} — {site.role} — {site.address}, {site.postalCode} {site.city},{' '}
            {site.country}.
            <br />
            Domicilio fiscale: {site.fiscalAddress}, {site.country}.
            <br />
            {!hasPlaceholderVat() && <>P. IVA {site.vatNumber}</>}
            {!hasPlaceholderVat() && hasPublicTaxCode() && ' · '}
            {hasPublicTaxCode() && <>Codice fiscale {site.taxCode}</>}
            <br />
            Email: <a href={`mailto:${site.email}`}>{site.email}</a>
            {!hasPlaceholderPec() && <> · PEC: {site.pec}</>}
            <br />
            {(hasPlaceholderVat() || hasPlaceholderTaxCode() || hasPlaceholderPec()) && (
              <em>
                I dati fiscali e la PEC non sono ancora configurati. Completare{' '}
                <code>src/config/site.ts</code> prima della pubblicazione.
              </em>
            )}
          </p>

          <h2>Oggetto del sito</h2>
          <p>
            Il sito presenta l’attività professionale di sviluppo web e consente agli utenti
            registrati di gestire prenotazioni e pagamenti. I contenuti hanno finalità informativa e
            non costituiscono offerta al pubblico ai sensi dell’art. 1336 c.c.
          </p>

          <h2>Proprietà intellettuale</h2>
          <p>
            Testi, grafica, codice e marchi presenti sul sito sono di proprietà del titolare o
            utilizzati con licenza. È vietata la riproduzione non autorizzata. I marchi di terzi
            citati appartengono ai rispettivi titolari.
          </p>

          <h2>Link esterni</h2>
          <p>
            Il sito può contenere link a siti di terzi. Il titolare non controlla questi siti e non
            risponde dei loro contenuti o delle loro pratiche privacy.
          </p>

          <h2>Limitazione di responsabilità</h2>
          <p>
            Il titolare cura l’aggiornamento delle informazioni ma non garantisce l’assenza di
            errori o interruzioni del servizio. Nei limiti consentiti dalla legge, non risponde dei
            danni derivanti dall’uso del sito o dall’impossibilità di usarlo.
          </p>

          <h2>Pagamenti e servizi</h2>
          <p>
            I pagamenti online sono gestiti da Nexi. Le condizioni dei servizi, i prezzi e i tempi
            sono indicati nelle pagine dei servizi e nel preventivo. Per i servizi su misura fa fede
            il preventivo sottoscritto.
          </p>

          <h2>Risoluzione delle controversie</h2>
          <p>
            Per i consumatori è disponibile la piattaforma europea di risoluzione online delle
            controversie:{' '}
            <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noreferrer noopener">
              ec.europa.eu/consumers/odr
            </a>
            . Resta ferma la competenza del foro prevista dalla legge.
          </p>

          <h2>Legge applicabile</h2>
          <p>
            Il sito è soggetto alla legge italiana. Per i rapporti con professionisti e aziende si
            applicano le condizioni contrattuali concordate.
          </p>

          <p>
            Consulta anche la <Link href={`/${locale}/privacy`}>{t('legal.privacy')}</Link> e la{' '}
            <Link href={`/${locale}/cookie-policy`}>{t('legal.cookie-policy')}</Link>.
          </p>

          <p className="text-sm text-muted-foreground">
            Ultimo aggiornamento: novembre 2026. Modello operativo: fai verificare il testo da un
            consulente legale prima della pubblicazione.
          </p>
        </article>
      </Container>
    </Section>
  )
}