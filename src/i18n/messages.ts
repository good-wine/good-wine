import it from '@/messages/it.json'
import en from '@/messages/en.json'

export type MessageDictionary = Record<string, unknown>

export const messages: Record<Locale, MessageDictionary> = {
  it: it as MessageDictionary,
  en: en as MessageDictionary,
}

export type Locale = 'it' | 'en'
export const locales: Locale[] = ['it', 'en']
export const defaultLocale: Locale = 'it'

export function getMessages(locale: Locale): MessageDictionary {
  return messages[locale] ?? messages[defaultLocale]
}
