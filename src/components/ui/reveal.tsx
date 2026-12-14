'use client'

import { cn } from '@/lib/cn'
import { useReveal } from './use-reveal'
import type { ReactNode } from 'react'

type RevealVariant = 'fade' | 'slide-up' | 'slide-down' | 'scale' | 'none'

interface RevealProps {
  children: ReactNode
  className?: string
  variant?: RevealVariant
  once?: boolean
  threshold?: number
  rootMargin?: string
  delay?: number
}

export function Reveal({
  children,
  className,
  variant = 'fade',
  once = true,
  threshold = 0.15,
  rootMargin = '0px 0px -10% 0px',
  delay,
}: RevealProps) {
  const {
    elementRef,
    className: revealClassName,
    style,
  } = useReveal({
    variant,
    once,
    threshold,
    rootMargin,
    delay,
  })

  return (
    <div ref={elementRef} className={cn(revealClassName, className)} style={style}>
      {children}
    </div>
  )
}
