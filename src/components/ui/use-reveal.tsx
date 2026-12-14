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

export function useReveal({
  variant = 'fade',
  threshold = 0.15,
  rootMargin = '0px 0px -10% 0px',
  once = true,
  delay = 0,
}: UseRevealOptions = {}) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)
  const elementRef = useRef<HTMLDivElement>(null)

  const handleIntersection = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries
      if (entry?.isIntersecting) {
        setIsVisible(true)
        if (once) {
          setHasTriggered(true)
        }
      } else if (!once) {
        setIsVisible(false)
      }
    },
    [once],
  )

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(handleIntersection, {
      threshold,
      rootMargin,
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [handleIntersection, threshold, rootMargin])

  const isRevealed = once ? hasTriggered && isVisible : isVisible

  const baseClasses = 'transition-all duration-700 ease-out'
  const variantClasses: Record<RevealVariant, string> = {
    fade: isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
    'slide-up': isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8',
    'slide-down': isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[-8px]',
    scale: isRevealed ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
    none: isRevealed ? 'opacity-100' : 'opacity-0',
  }

  const style: React.CSSProperties = {}
  if (delay > 0) {
    style.transitionDelay = `${delay}ms`
  }

  return {
    elementRef,
    isVisible: isRevealed,
    className: `${baseClasses} ${variantClasses[variant]}`,
    style,
  }
}
