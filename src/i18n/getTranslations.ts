import { getMessages, Locale } from './messages'

export async function getTranslations({
  locale,
  namespace,
}: {
  locale: string
  namespace: string
}) {
  const messages = getMessages(locale as Locale)
  const ns = messages[namespace] as Record<string, any> ?? {}
  return (key: string, vars?: Record<string, string | number>) => {
    const parts = key.split('.')
    let val: any = ns
    for (const part of parts) {
      val = val?.[part]
    }
    let risultato = typeof val === 'string' ? val : key
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        risultato = risultato.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
      }
    }
    return risultato
  }
}