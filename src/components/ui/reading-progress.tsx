'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'

export function ReadingProgress({ className }: { className?: string }) {
  const { t } = useT()
  const [progress, setProgress] = useState(0)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return

    const onScroll = () => {
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight
      const value = height ? (winScroll / height) * 100 : 0
      // CSSOM: consentito dalla CSP anche senza 'unsafe-inline' sugli attributi style.
      bar.style.transform = `scaleX(${value / 100})`
      setProgress(value)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      ref={barRef}
      className={cn(
        'reading-progress-bar fixed top-0 left-0 h-1 z-[60] bg-primary transition-all duration-100',
        className,
      )}
      role="progressbar"
      aria-label={t('common', 'progresso-lettura')}
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    />
  )
}
