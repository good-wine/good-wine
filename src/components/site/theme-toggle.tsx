'use client'

import type React from 'react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Moon, Monitor, Sun } from 'lucide-react'
import { Button } from '@buonvino/react'
import { useT } from '@/i18n/TProvider'

type Preference = 'auto' | 'light' | 'dark'

const PREFERENCES: readonly Preference[] = ['auto', 'light', 'dark']
const PREF_KEY = 'buonvino-theme-preference'

function getStoredPreference(): Preference {
  try {
    const value = localStorage.getItem(PREF_KEY)
    return value === 'auto' || value === 'light' || value === 'dark' ? value : 'auto'
  } catch {
    return 'auto'
  }
}

function isNight(): boolean {
  const hour = new Date().getHours()
  return hour < 7 || hour >= 20
}

export function ThemeToggle() {
  const { setTheme } = useTheme()
  const { t } = useT()
  const [preference, setPreference] = useState<Preference>(getStoredPreference)

  // Applica la preferenza: in modalità auto si ricalcola in base all'ora corrente.
  useEffect(() => {
    const effective = preference === 'auto' ? (isNight() ? 'dark' : 'light') : preference
    setTheme(effective)
    try {
      localStorage.setItem(PREF_KEY, preference)
    } catch {}
  }, [preference, setTheme])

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

  const effective = preference === 'auto' ? (isNight() ? 'dark' : 'light') : preference

  return (
    <Button
      variant="ghost"
      size="icon"
      className="touch-target"
      suppressHydrationWarning
      aria-label={labels[nextPreference]}
      onClick={() => setPreference(nextPreference)}
    >
      {icons[effective]}
    </Button>
  )
}
