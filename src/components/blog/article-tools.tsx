'use client'

import { useEffect, useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@buonvino/react'
import { LinkedinIcon } from '@/components/site/brand-icons'

export function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      const value = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0
      setProgress(Math.min(100, Math.max(0, value)))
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
        className="h-full bg-primary transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

export function ArticleActions() {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast.success('Link copiato')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Copia non riuscita. Seleziona e copia l’indirizzo dalla barra.')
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
        {copied ? 'Copiato' : 'Copia link'}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={shareOnLinkedIn}>
        <LinkedinIcon className="size-4" />
        Condividi
      </Button>
    </div>
  )
}
