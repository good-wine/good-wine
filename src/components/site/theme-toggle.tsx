'use client'

import type React from 'react'
import { useEffect, useState } from 'react'
import { Button } from '@buonvino/react'
import { useT } from '@/i18n/TProvider'

type Preference = 'auto' | 'light' | 'dark'
type ResolvedTheme = 'light' | 'dark'

const PREFERENCES: readonly Preference[] = ['auto', 'light', 'dark']
const COOKIE_OPTIONS = 'path=/; max-age=31536000; SameSite=Lax'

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

function getCookieValue(): ResolvedTheme | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|; )theme=([^;]+)/)
  return match ? (match[1] as ResolvedTheme) : null
}

function setCookie(theme: ResolvedTheme) {
  if (typeof document === 'undefined') return
  document.cookie = `theme=${theme}; ${COOKIE_OPTIONS}`
}

const ICON_AUTO = (
  <svg
    className="size-5"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
)

const ICON_LIGHT = (
  <svg
    className="size-5"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
)

const ICON_DARK = (
  <svg
    className="size-5"
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </svg>
)

function getIcon(preference: Preference): React.ReactElement {
  if (preference === 'auto') return ICON_AUTO
  if (preference === 'light') return ICON_LIGHT
  return ICON_DARK
}

export function useTheme() {
  const [preference, setPreference] = useState<Preference>('auto')

  // Dopo l'idratazione: se non c'è cookie, determina il tema dall'ora del
  // cliente e salvalo in cookie. Se c'è già un cookie, usa il suo valore.
  useEffect(() => {
    const cookieTheme = getCookieValue()
    if (cookieTheme) {
      const next: Preference = cookieTheme === 'dark' ? 'dark' : 'light'
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreference(next)
      applyTheme(cookieTheme)
    } else {
      const theme = resolveTheme('auto')
      applyTheme(theme)
      setCookie(theme)
    }
  }, [])

  function setTheme(next: Preference) {
    setPreference(next)
    applyTheme(resolveTheme(next))
    setCookie(resolveTheme(next))
  }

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
        {ICON_DARK}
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

  return (
    <Button
      variant="ghost"
      size="icon"
      className="touch-target"
      suppressHydrationWarning
      aria-label={labels[nextPreference]}
      onClick={() => setTheme(nextPreference)}
    >
      {getIcon(preference)}
    </Button>
  )
}
