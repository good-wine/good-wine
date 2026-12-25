'use client'

import { useEffect, useState, useCallback, useRef } from 'react'

type RevealVariant = 'fade' | 'slide-up' | 'slide-down' | 'scale' | 'none'

interface UseRevealOptions {
  variant?: RevealVariant
  threshold?: number
  rootMargin?: string
  once?: boolean
  delay?: number
}

const hiddenClasses: Record<RevealVariant, string> = {
  fade: 'opacity-0 translate-y-4',
  'slide-up': 'opacity-0 translate-y-8',
  'slide-down': 'opacity-0 -translate-y-2',
  scale: 'opacity-0 scale-95',
  none: 'opacity-0',
}

const visibleClasses: Record<RevealVariant, string> = {
  fade: 'opacity-100 translate-y-0',
  'slide-up': 'opacity-100 translate-y-0',
  'slide-down': 'opacity-100 translate-y-0',
  scale: 'opacity-100 scale-100',
  none: 'opacity-100',
}

export function useReveal({
  variant = 'fade',
  threshold = 0.15,
  rootMargin = '0px 0px -10% 0px',
  once = true,
  delay = 0,
}: UseRevealOptions = {}) {
  // Il contenuto è visibile già nell'HTML SSR (utile senza JavaScript e per
  // screenshot/SEO). Solo dopo il mount, se l'elemento è sotto la piega e
  // l'utente non ha chiesto movimento ridotto, lo prepariamo all'animazione.
  const [isHidden, setIsHidden] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)
  const elementRef = useRef<HTMLDivElement>(null)

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries
      if (entry?.isIntersecting) {
        setHasTriggered(true)
        setIsHidden(false)
      } else if (!once) {
        setIsHidden(true)
      }
    },
    [once],
  )

  useEffect(() => {
    const element = elementRef.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const rect = element.getBoundingClientRect()
    if (once && rect.top < window.innerHeight * 0.9) return

    // Nasconde gli elementi sotto la piega dopo il primo frame, così l'HTML SSR
    // resta visibile e l'animazione parte solo quando entrano nel viewport.
    let frame = 0
    if (rect.top >= window.innerHeight * 0.9) {
      frame = requestAnimationFrame(() => {
        setHasTriggered(false)
        setIsHidden(true)
      })
    }

    const observer = new IntersectionObserver(handleIntersection, {
      threshold,
      rootMargin,
    })
    observer.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [handleIntersection, once, threshold, rootMargin])

  useEffect(() => {
    const element = elementRef.current
    if (!element || delay <= 0) return
    // CSSOM: evitiamo l'attributo style nell'HTML SSR, bloccato dalla CSP strict.
    element.style.transitionDelay = `${delay}ms`
  }, [delay])

  const isRevealed = once ? hasTriggered || !isHidden : !isHidden
  const shouldAnimate = isHidden || hasTriggered

  return {
    elementRef,
    isVisible: isRevealed,
    className: `${shouldAnimate ? 'transition-all duration-700 ease-out' : ''} ${
      isRevealed ? visibleClasses[variant] : hiddenClasses[variant]
    }`,
  }
}
