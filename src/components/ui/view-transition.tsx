'use client'

import { useEffect, useState } from 'react'

let hasViewTransition = false

if (typeof document !== 'undefined' && 'startViewTransition' in document) {
  hasViewTransition = true
}

export function useViewTransition() {
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    if (!hasViewTransition) return

    const handlePageShow = (event: Event) => {
      if ((event as PersistedStateEvent).persisted) {
        setIsTransitioning(true)
      }
    }

    document.addEventListener('pageshow', handlePageShow as EventListener)
    return () => document.removeEventListener('pageshow', handlePageShow as EventListener)
  }, [])

  const startViewTransition = (callback: () => Promise<void> | void) => {
    if (hasViewTransition) {
      setIsTransitioning(true)
      const transition = document.startViewTransition(callback)
      transition.finished.finally(() => setIsTransitioning(false))
      return transition
    }
    callback()
    return { finished: Promise.resolve() }
  }

  return { startViewTransition, isTransitioning, supported: hasViewTransition }
}

export function ViewTransitionGroup({
  name,
  children,
}: {
  name: string
  children: React.ReactNode
}) {
  return <div data-view-transition={name}>{children}</div>
}

interface PersistedStateEvent extends Event {
  persisted?: boolean
}
