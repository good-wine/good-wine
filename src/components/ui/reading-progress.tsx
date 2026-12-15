'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'

export function ReadingProgress({ className }: { className?: string }) {
  const { t } = useT()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const winScroll = document.documentElement.scrollTop || document.body.scrollTop
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight
      setProgress(height ? (winScroll / height) * 100 : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={cn(
        'fixed top-0 left-0 h-1 z-[60] bg-primary transition-all duration-100',
        className,
      )}
      style={{ transform: `scaleX(${progress / 100})`, transformOrigin: 'left' }}
      role="progressbar"
      aria-label={t('common', 'progresso-lettura')}
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    />
  )
}
