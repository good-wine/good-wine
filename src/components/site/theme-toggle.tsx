'use client'

import type React from 'react'
import { useEffect, useState } from 'react'
import { Moon, Monitor, Sun } from 'lucide-react'
import { Button } from '@buonvino/react'
import { useT } from '@/i18n/TProvider'

type Preference = 'auto' | 'light' | 'dark'
type ResolvedTheme = 'light' | 'dark'

const PREFERENCES: readonly Preference[] = ['auto', 'light', 'dark']
const PREF_KEY = 'buonvino-theme-preference'

function getStoredPreference(): Preference {
  if (typeof window === 'undefined') return 'auto'
  try {
    const value = localStorage.getItem(PREF_KEY)
    return value === 'auto' || value === 'light' || value === 'dark' ? value : 'auto'
  } catch {
    return 'auto'
  }
}

function resolveTheme(preference: Preference): ResolvedTheme {
  if (preference === 'light') return 'light'
  if (preference === 'dark') return 'dark'
  const hour = new Date().getHours()
  return hour < 7 || hour >= 20 ? 'dark' : 'light'
}

function applyTheme(theme: ResolvedTheme) {
  if (typeof document === 'undefined') return
  if (theme === 'dark') {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

export function useTheme() {
  const [preference, setPreference] = useState<Preference>('auto')

  // Legge la preferenza salvata solo dopo l'idratazione: sul server e sul
  // client durante l'idratazione il valore è sempre 'auto', evitando mismatch.
  useEffect(() => {
    setPreference(getStoredPreference()) // eslint-disable-line react-hooks/set-state-in-effect
  }, [])

  function setTheme(next: Preference) {
    setPreference(next)
    try {
      localStorage.setItem(PREF_KEY, next)
    } catch {}
    applyTheme(resolveTheme(next))
  }

  // Applica il tema risolto dopo l'idratazione: evita mismatch con il server.
  useEffect(() => {
    applyTheme(resolveTheme(preference))
  }, [preference])

  return { setTheme, preference }
}

export function ThemeToggle() {
  const { setTheme, preference } = useTheme()
  const { t } = useT()

  if (typeof window === 'undefined') {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="touch-target"
        aria-label={t('theme-toggle', 'caricamento-tema')}
        disabled
      >
        <Moon className="size-5" />
      </Button>
    )
  }

  const nextIndex = (PREFERENCES.indexOf(preference) + 1) % PREFERENCES.length
  const nextPreference: Preference = PREFERENCES[nextIndex]!

  const labels: Record<Preference, string> = {
    auto: t('theme-toggle', 'tema-automatico'),
    light: t('theme-toggle', 'passa-tema-chiaro'),
    dark: t('theme-toggle', 'passa-tema-scuro'),
  }

  const icons: Record<Preference, React.ReactElement> = {
    auto: <Monitor className="size-5" />,
    light: <Sun className="size-5" />,
    dark: <Moon className="size-5" />,
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="touch-target"
      suppressHydrationWarning
      aria-label={labels[nextPreference]}
      onClick={() => setTheme(nextPreference)}
    >
      {icons[preference]}
    </Button>
  )
}
