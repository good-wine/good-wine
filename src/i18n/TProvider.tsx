'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getMessages, Locale } from '@/i18n/messages'

type TContextType = {
  locale: Locale
  t: (namespace: string, key: string, vars?: Record<string, string | number>) => string
} | undefined

const TContext = createContext<TContextType>(undefined)

export function TProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [t, setT] = useState<(namespace: string, key: string, vars?: Record<string, string | number>) => string>((_ns, key) => key)

  useEffect(() => {
    const messages = getMessages(locale)
    setT((ns, key, vars) => {
      if (!ns) return key ?? ''
      const parts = ns.split('.')
      let val: any = messages
      for (const part of parts) {
        val = val?.[part]
      }
      if (!val || typeof val !== 'object') return key
      let result: any = val
      for (const part of key.split('.')) {
        result = result?.[part]
      }
      let risultato = typeof result === 'string' ? result : key
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          risultato = risultato.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
        }
      }
      return risultato
    })
  }, [locale])

  return (
    <TContext.Provider value={{ locale, t }}>
      {children}
    </TContext.Provider>
  )
}

export function useT() {
  const ctx = useContext(TContext)
  if (!ctx) throw new Error('useT must be used within a TProvider')
  return ctx
}