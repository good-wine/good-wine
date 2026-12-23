'use client'

import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useToast, type ToastContent } from './use-toast'
import { useT } from '@/i18n/TProvider'

export function Toaster() {
  const { toasts } = useToast()

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed top-0 z-[100] flex max-h-screen w-full flex-col items-center gap-4 p-4 pointer-events-none sm:items-end sm:p-6 lg:top-4 lg:right-0 lg:bottom-0 lg:w-full lg:items-end"
    >
      {toasts.map((t) => (
        <Toast key={t.id} {...t} />
      ))}
    </div>
  )
}

function Toast({ id, title, description, variant = 'default', action, open = true }: ToastContent) {
  const { dismiss: dismissToast } = useToast()
  const { t } = useT()

  const variantConfig: Record<string, string> = {
    default: 'bg-background text-foreground border-border',
    destructive: 'bg-destructive text-destructive-foreground border-destructive/30',
    warning: 'bg-orange-500/10 text-orange-900 border-orange-500/30',
    success: 'bg-[var(--color-emerald-500)]/10 text-emerald-900 border-emerald-500/30',
  }

  const handleDismiss = () => dismissToast(id)

  return (
    <div
      data-slot="toast"
      role={variant === 'destructive' ? 'alert' : 'status'}
      aria-live={variant === 'destructive' ? 'assertive' : 'polite'}
      className={cn(
        'group relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-xl border p-4 pr-3 shadow-lg transition-all duration-300',
        variantConfig[variant],
        open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
      )}
    >
      <div className="flex items-center gap-3">
        {variant === 'destructive' && (
          <svg
            className="h-5 w-5 shrink-0 text-destructive"
            aria-hidden
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 001.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586l-1.293-1.293a1 1 0 00-1.414 1.414z" />
          </svg>
        )}
        {variant === 'warning' && (
          <svg
            className="h-5 w-5 shrink-0 text-orange-900"
            aria-hidden
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.908-1.742 2.908H4.42c-1.53 0-2.493-1.574-1.743-2.908l5.58-9.92zM11 13a1 1 0 11-2 0a1 1 0 012 0z" />
          </svg>
        )}
        {variant === 'success' && (
          <svg
            className="h-5 w-5 shrink-0 text-emerald-900"
            aria-hidden
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM3.707 9.293a1 1 0 001.414 0L6 10.586l3.293-3.293a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L8.414 12l-1.293 1.293a1 1 0 01-1.414-1.414L6 9.414l-1.293-1.293a1 1 0 00-1.414 1.414z" />
          </svg>
        )}
        <div className="space-y-1">
          {title && <div className="text-sm font-semibold">{title}</div>}
          {description && <div className="text-sm opacity-90">{description}</div>}
        </div>
      </div>
      {action && (
        <button
          onClick={(event) => {
            event.stopPropagation()
            action.onClick()
            handleDismiss()
          }}
          className="inline-flex min-h-11 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {action.label} <ChevronRight className="size-4 ml-1" />
        </button>
      )}
      <button
        onClick={handleDismiss}
        className="absolute right-1 top-1 grid size-11 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        aria-label={t('common', 'chiudi-notifica')}
      >
        <span className="sr-only">{t('common', 'chiudi-notifica')}</span>
        <ChevronRight className="size-4" />
      </button>
    </div>
  )
}
