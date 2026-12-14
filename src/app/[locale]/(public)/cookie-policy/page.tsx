import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import Link from 'next/link'
import { Section } from '@buonvino/react'
import { WideContainer as Container } from '@/components/site/wide-container'
import { site } from '@/config/site'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal' })
  return {
    title: t('legal.cookie-policy'),
    description: 'Quali cookie usa il sito, perché e come gestire il consenso.',
    alternates: { canonical: `/${locale}/cookie-policy` },
  }
}

export default async function CookiePolicyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'legal' })
  return (
    <Section spacing="lg">
      <Container className="max-w-3xl">
        <article className="prose-buonvino">
          <p className="eyebrow">{t('legal.cookie-policy')}</p>
          <h1>Cookie policy</h1>
          <p>
            Questa pagina spiega quali cookie e tecnologie simili usa <strong>{site.domain}</strong>{' '}
            e come puoi gestire il consenso. Si integra con la{' '}
            <Link href={`/${locale}/privacy`}>{t('legal.privacy')}</Link>.
          </p>

          <h2>Cosa sono i cookie</h2>
          <p>
            I cookie sono piccoli file salvati dal browser. Possono essere tecnici (necessari al
            funzionamento) oppure di misurazione e marketing. Il sito usa anche{' '}
            <strong>localStorage</strong> per ricordare le preferenze, ad esempio il consenso
            cookie.
          </p>

          <h2>Cookie e storage utilizzati</h2>
          <div className="overflow-x-auto max-w-full">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>Finalità</th>
                  <th>Durata</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>__Host-gb_session</code> / <code>gb_session</code>
                  </td>
                  <td>Tecnico</td>
                  <td>Sessione autenticata e sicurezza. HttpOnly, SameSite=Lax.</td>
                  <td>30 giorni (configurabile)</td>
                </tr>
                <tr>
                  <td>
                    <code>_buonvino_consent</code>
                  </td>
                  <td>Tecnico (localStorage)</td>
                  <td>Memorizza le preferenze cookie.</td>
                  <td>Fino a cancellazione</td>
                </tr>
                <tr>
                  <td>
                    <code>buonvino-theme</code>
                  </td>
                  <td>Tecnico (localStorage)</td>
                  <td>Ricorda il tema chiaro/scuro.</td>
                  <td>Fino a cancellazione</td>
                </tr>
                <tr>
                  <td>Cookie Nexi</td>
                  <td>Terze parti</td>
                  <td>Pagina di pagamento ospitata da Nexi, solo quando avvii un pagamento.</td>
                  <td>Secondo la policy Nexi</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            <em>Segnaposto:</em> se aggiungi analytics (es. Plausible, GA4) o pixel marketing,
            aggiorna questa tabella e il banner prima del rilascio.
          </p>

          <h2>Consenso</h2>
          <p>
            I cookie tecnici non richiedono consenso. I cookie di misurazione e marketing vengono
            attivati solo dopo un’azione positiva nel banner. Puoi modificare la scelta in qualsiasi
            momento dal link “Impostazioni cookie” nel footer.
          </p>

          <h2>Come disabilitare i cookie</h2>
          <p>
            Puoi gestire i cookie dalle impostazioni del browser. La disabilitazione dei cookie
            tecnici può impedire l’accesso all’area clienti. Link utili:{' '}
            <a
              href="https://support.google.com/chrome/answer/95647"
              target="_blank"
              rel="noreferrer noopener"
            >
              Chrome
            </a>
            ,{' '}
            <a
              href="https://support.mozilla.org/it/kb/Attivare%20e%20disattivare%20i%20cookie"
              target="_blank"
              rel="noreferrer noopener"
            >
              Firefox
            </a>
            ,{' '}
            <a
              href="https://support.apple.com/it-it/guide/safari/sfri11471/mac"
              target="_blank"
              rel="noreferrer noopener"
            >
              Safari
            </a>
            .
          </p>

          <h2>Contatti</h2>
          <p>
            Per domande: <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>

          <p className="text-sm text-muted-foreground">
            Ultimo aggiornamento: novembre 2026. Modello operativo da verificare con un consulente
            legale prima della pubblicazione.
          </p>
        </article>
      </Container>
    </Section>
  )
}