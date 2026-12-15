'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { getMessages, type Locale } from '@/i18n/messages'

type Translator = (namespace: string, key: string, vars?: Record<string, string | number>) => string

type TContextType = {
  locale: Locale
  t: Translator
}

const TContext = createContext<TContextType | undefined>(undefined)

function createTranslator(messages: Record<string, unknown>): Translator {
  return (namespace, key, vars) => {
    if (!namespace) return key ?? ''

    let node: unknown = messages
    for (const part of namespace.split('.')) {
      node = node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined
    }

    // Supporta anche namespace e chiave concatenati (es. t('home.cta-title')).
    if (node === undefined) {
      let combined: unknown = messages
      for (const part of `${namespace}.${key}`.split('.')) {
        combined =
          combined && typeof combined === 'object'
            ? (combined as Record<string, unknown>)[part]
            : undefined
      }
      node = combined
      if (typeof node === 'string') return format(node, vars)
      return key
    }

    let result: unknown = node
    for (const part of key.split('.')) {
      result =
        result && typeof result === 'object' ? (result as Record<string, unknown>)[part] : undefined
    }

    return typeof result === 'string' ? format(result, vars) : key
  }
}

function format(value: string, vars?: Record<string, string | number>) {
  if (!vars) return value
  let result = value
  for (const [name, replacement] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{${name}\\}`, 'g'), String(replacement))
  }
  return result
}

export function TProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const value = useMemo<TContextType>(() => {
    const messages = getMessages(locale) as Record<string, unknown>
    return { locale, t: createTranslator(messages) }
  }, [locale])

  return <TContext.Provider value={value}>{children}</TContext.Provider>
}

export function useT() {
  const ctx = useContext(TContext)
  if (!ctx) throw new Error('useT must be used within a TProvider')
  return ctx
}
