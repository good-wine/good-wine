'use client'

import { useCallback, useEffect, useRef } from 'react'
import { Trash2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@buonvino/react'

export function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  title = 'Conferma l’operazione',
  description,
  confirmLabel = 'Conferma',
  cancelLabel = 'Annulla',
  variant = 'destructive',
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'destructive' | 'default'
  children?: React.ReactNode
}) {
  const confirmRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  const handleConfirm = useCallback(() => {
    onConfirm()
    onOpenChange(false)
  }, [onConfirm, onOpenChange])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onOpenChange])

  useEffect(() => {
    if (open) confirmRef.current?.focus()
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      aria-hidden={false}
      aria-modal="true"
      role="dialog"
      aria-labelledby="confirm-dialog-title"
      ref={dialogRef}
    >
      <div
        className={cn(
          'fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity',
          open ? 'opacity-100' : 'opacity-0',
          open ? 'pointer-events-auto' : 'pointer-events-none',
        )}
        onClick={() => onOpenChange(false)}
      />
      <div
        className={cn(
          'relative flex w-full max-w-md flex-col rounded-xl border border-border bg-background shadow-xl transition-all duration-300',
          open ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4',
        )}
      >
        <div className="flex flex-col space-y-4 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'shrink-0 grid size-9 place-items-center rounded-full',
                variant === 'destructive'
                  ? 'border border-destructive/20 bg-destructive/10 text-destructive'
                  : 'border border-primary/20 bg-primary/10 text-primary',
              )}
            >
              {variant === 'destructive' ? (
                <AlertCircle className="size-5" aria-hidden />
              ) : (
                <Trash2 className="size-5" aria-hidden />
              )}
            </div>
            <h3 id="confirm-dialog-title" className="font-display text-lg font-bold">
              {title}
            </h3>
          </div>
          {description && (
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          )}
          {children}
        </div>
        <div className="flex items-center justify-end gap-2 p-6 sm:p-8 border-t">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-sm font-medium"
            ref={confirmRef}
            autoFocus
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant}
            size="sm"
            onClick={handleConfirm}
            className="text-sm font-medium"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
