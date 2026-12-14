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
    title: t('legal.privacy'),
    description:
      'Informativa sul trattamento dei dati personali ai sensi del Regolamento UE 2016/679 (GDPR).',
    alternates: { canonical: `/${locale}/privacy` },
    robots: { index: true, follow: true },
  }
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal' })
  return (
    <Section spacing="lg">
      <Container className="max-w-3xl">
        <article className="prose-buonvino">
          <p className="eyebrow">{t('legal.privacy')}</p>
          <h1>Privacy policy</h1>
          <p>
            Questa informativa descrive come vengono trattati i dati personali degli utenti del sito{' '}
            <strong>{site.domain}</strong>, ai sensi del Regolamento (UE) 2016/679 (“GDPR”) e del
            D.Lgs. 196/2003.
          </p>

          <h2>1. Titolare del trattamento</h2>
          <p>
            {site.legalName}, sede operativa {site.address}, {site.postalCode} {site.city};
            domicilio fiscale {site.fiscalAddress}, {site.country}
            {!hasPlaceholderVat() && <> — P. IVA {site.vatNumber}</>}
            {hasPublicTaxCode() && <> — codice fiscale {site.taxCode}</>}
            {' — email '}
            <a href={`mailto:${site.email}`}>{site.email}</a>
            {!hasPlaceholderPec() && <> — PEC {site.pec}</>}.
          </p>
          {(hasPlaceholderVat() || hasPlaceholderTaxCode() || hasPlaceholderPec()) && (
            <p>
              <em>
                I dati identificativi mancanti sono segnaposto e devono essere completati prima
                della pubblicazione.
              </em>
            </p>
          )}

          <h2>2. Quali dati raccolgo</h2>
          <ul>
            <li>
              <strong>Dati di account:</strong> nome, email, password (salvata solo come hash),
              stato di verifica dell’email.
            </li>
            <li>
              <strong>Dati aziendali (account B2B):</strong> ragione sociale, partita IVA, codice
              fiscale, indirizzo, email di fatturazione, SDI/PEC, recapiti.
            </li>
            <li>
              <strong>Dati di prenotazione:</strong> servizi scelti, quantità, slot, note, stato
              della prenotazione e del pagamento.
            </li>
            <li>
              <strong>Dati di contatto:</strong> nome, email, azienda, telefono, oggetto e
              messaggio.
            </li>
            <li>
              <strong>Dati tecnici:</strong> indirizzo IP, user agent, data e ora delle richieste,
              necessari per sicurezza e funzionamento.
            </li>
          </ul>

          <h2>3. Finalità e basi giuridiche</h2>
          <ul>
            <li>
              <strong>Esecuzione del contratto</strong> (art. 6.1.b): creazione dell’account,
              prenotazioni, pagamenti, gestione dell’area clienti.
            </li>
            <li>
              <strong>Obblighi legali</strong> (art. 6.1.c): fatturazione, conservazione fiscale,
              sicurezza.
            </li>
            <li>
              <strong>Consenso</strong> (art. 6.1.a): cookie non necessari e comunicazioni
              facoltative. Il consenso è revocabile in ogni momento.
            </li>
            <li>
              <strong>Interesse legittimo</strong> (art. 6.1.f): prevenzione di abusi, sicurezza,
              risposta a richieste di contatto.
            </li>
          </ul>

          <h2>4. Pagamenti</h2>
          <p>
            I pagamenti online dei servizi a pacchetto sono gestiti tramite il provider{' '}
            <strong>Nexi</strong>. I dati della carta vengono inseriti direttamente sulla pagina
            ospitata da Nexi e non transitano né vengono conservati sui server di questo sito. Il
            sito conserva solo identificativi di transazione, importo, valuta e stato del pagamento,
            necessari per riconciliazione e assistenza.
          </p>

          <h2>5. Destinatari</h2>
          <p>
            I dati possono essere trattati da fornitori che operano come responsabili del
            trattamento: provider di hosting e database, provider di posta elettronica
            transazionale, provider di pagamento Nexi, consulenti fiscali e legali. L’elenco
            aggiornato è disponibile su richiesta.
          </p>
          <p>
            I nominativi specifici dei fornitori di hosting, posta transazionale e consulenza
            fiscale devono essere confermati sulla base dei rapporti effettivamente in essere prima
            della pubblicazione definitiva.
          </p>

          <h2>6. Conservazione</h2>
          <ul>
            <li>Dati account: fino alla cancellazione dell’account, salvo obblighi di legge.</li>
            <li>Prenotazioni e fatture: 10 anni per obblighi fiscali.</li>
            <li>Messaggi di contatto: 24 mesi.</li>
            <li>Log tecnici: 6 mesi.</li>
            <li>Token di verifica e reset: fino alla scadenza o all’utilizzo.</li>
          </ul>

          <h2>7. Diritti dell’interessato</h2>
          <p>
            Puoi chiedere accesso, rettifica, cancellazione, limitazione, opposizione e portabilità
            dei dati, oltre alla revoca del consenso, scrivendo a{' '}
            <a href={`mailto:${site.email}`}>{site.email}</a>. Puoi proporre reclamo al Garante per
            la protezione dei dati personali (
            <a href="https://www.garanteprivacy.it" target="_blank" rel="noreferrer noopener">
              garanteprivacy.it
            </a>
            ).
          </p>

          <h2>8. Cookie</h2>
          <p>
            Il sito usa cookie tecnici necessari alla sessione e alla sicurezza. I cookie non
            necessari vengono attivati solo con il consenso. Dettagli nella{' '}
            <Link href={`/${locale}/cookie-policy`}>{t('legal.cookie-policy')}</Link>.
          </p>

          <h2>9. Modifiche</h2>
          <p>
            Questa informativa può essere aggiornata. La data dell’ultima modifica è indicata in
            fondo. Le modifiche sostanziali vengono comunicate agli utenti registrati.
          </p>

          <p className="text-sm text-muted-foreground">
            Ultimo aggiornamento: novembre 2026. Questo testo è un modello operativo: prima della
            pubblicazione fai verificare i dati e le clausole da un consulente legale.
          </p>
        </article>
      </Container>
    </Section>
  )
}