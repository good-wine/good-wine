'use client'

import type React from 'react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Moon, Monitor, Sun } from 'lucide-react'
import { Button } from '@buonvino/react'
import { useT } from '@/i18n/TProvider'

type Theme = 'system' | 'light' | 'dark'

const THEMES: readonly Theme[] = ['system', 'light', 'dark']

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const { t } = useT()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  if (!mounted) {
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

  const resolved: Theme =
    theme === 'system' || theme === 'light' || theme === 'dark' ? theme : 'system'
  const nextIndex = (THEMES.indexOf(resolved) + 1) % THEMES.length
  const next: Theme = THEMES[nextIndex]!

  const labels: Record<Theme, string> = {
    system: t('theme-toggle', 'usa-tema-sistema'),
    light: t('theme-toggle', 'passa-tema-chiaro'),
    dark: t('theme-toggle', 'passa-tema-scuro'),
  }

  const icons: Record<Theme, React.ReactElement> = {
    system: <Monitor className="size-5" />,
    light: <Sun className="size-5" />,
    dark: <Moon className="size-5" />,
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="touch-target"
      suppressHydrationWarning
      aria-label={labels[next]}
      onClick={() => setTheme(next)}
    >
      {icons[next]}
    </Button>
  )
}
