import it from '@/messages/it.json'
import en from '@/messages/en.json'

export const messages: Record<string, Record<string, any>> = {
  it,
  en,
}

export type Locale = 'it' | 'en'
export const locales: Locale[] = ['it', 'en']
export const defaultLocale: Locale = 'it'

export function getMessages(locale: Locale): Record<string, any> {
  return messages[locale] as Record<string, any>
}