'use client'

import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'

export function BackToTop({
  className,
  threshold = 300,
}: {
  className?: string
  threshold?: number
}) {
  const { t } = useT()
  const [visible, setVisible] = useState(false)
  const [footerVisible, setFooterVisible] = useState(false)
  const label = t('common', 'torna-allinizio')

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])

  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer) return

    const observer = new IntersectionObserver((entries) => {
      setFooterVisible(entries.some((entry) => entry.isIntersecting))
    })
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  if (!visible || footerVisible) return null

  return (
    <Link
      href="#top"
      className={cn(
        'fixed right-4 bottom-24 z-40 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 translate-y-0 opacity-100 hover:translate-y-1 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:right-6 lg:bottom-6',
        'group',
        className,
      )}
      aria-label={label}
    >
      <ArrowUp
        className="size-5 transition-transform duration-200 group-hover:-translate-y-0.5"
        aria-hidden
      />
      <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 hidden text-[10px] font-medium whitespace-nowrap text-muted-foreground group-hover:inline-block">
        {label}
      </span>
    </Link>
  )
}
