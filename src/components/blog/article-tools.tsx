'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@buonvino/react'
import { LinkedinIcon } from '@/components/site/brand-icons'
import { useT } from '@/i18n/TProvider'

export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return

    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const value = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0
      // CSSOM: consentito dalla CSP anche senza 'unsafe-inline' sugli attributi style.
      bar.style.width = `${Math.min(100, Math.max(0, value))}%`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-0.5 bg-transparent">
      <div
        ref={barRef}
        className="h-full w-0 bg-primary transition-[width] duration-150 ease-out"
      />
    </div>
  )
}

export function ArticleActions() {
  const { t } = useT()
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast.success(t('articolo', 'link-copiato'))
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error(t('articolo', 'copia-fallita'))
    }
  }

  function shareOnLinkedIn() {
    const url = encodeURIComponent(window.location.href)
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" size="sm" onClick={copyLink} aria-live="polite">
        {copied ? (
          <Check className="size-4" aria-hidden />
        ) : (
          <Link2 className="size-4" aria-hidden />
        )}
        {copied ? t('articolo', 'copiato') : t('articolo', 'copia-link')}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={shareOnLinkedIn}>
        <LinkedinIcon className="size-4" />
        {t('articolo', 'condividi')}
      </Button>
    </div>
  )
}
