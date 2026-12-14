'use client'

import { useEffect } from 'react'

let hasViewTransition = false

if (typeof document !== 'undefined' && 'startViewTransition' in document) {
  hasViewTransition = true
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  // Wrap navigation in view transitions
  useEffect(() => {
    if (!hasViewTransition) return

    let activeTransition: ViewTransition | null = null

    // Next.js chiama pushState/replaceState dentro useInsertionEffect:
    // qui non si può programmare un aggiornamento di stato React (genera
    // "useInsertionEffect must not schedule updates"). La transizione è
    // gestita dal CSS e non richiede stato nel componente.
    const startViewTransition = (callback: () => void) => {
      // Con la scheda in background il browser annulla la transizione e
      // rifiuta la promise `ready`: meglio non avviarla affatto.
      if (document.visibilityState === 'hidden') {
        callback()
        return
      }

      if (activeTransition) {
        // Una transizione è già in corso: non avviarne una seconda.
        callback()
        return
      }

      try {
        const transition = document.startViewTransition(callback)
        activeTransition = transition
        transition.ready.catch(() => {})
        transition.finished
          .catch(() => {})
          .finally(() => {
            activeTransition = null
          })
      } catch {
        callback()
      }
    }

    const originalPushState = window.history.pushState
    const originalReplaceState = window.history.replaceState

    window.history.pushState = function (...args) {
      originalPushState.apply(this, args)
      startViewTransition(() => {})
    }

    window.history.replaceState = function (...args) {
      originalReplaceState.apply(this, args)
      startViewTransition(() => {})
    }

    return () => {
      window.history.pushState = originalPushState
      window.history.replaceState = originalReplaceState
    }
  }, [])

  return (
    <div data-view-transition="page" className="min-h-dvh">
      {children}
    </div>
  )
}
