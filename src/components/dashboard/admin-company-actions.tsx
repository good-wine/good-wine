'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import {
  formControlClass,
  primaryFormActionClass,
  secondaryFormActionClass,
} from '@/components/forms/form-styles'

export function AdminCompanyActions({ id }: { id: string }) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function review(action: 'approve' | 'reject') {
    if (action === 'reject' && reason.trim().length < 5) {
      setMessage('Indica una motivazione di almeno 5 caratteri.')
      return
    }
    setPending(true)
    setMessage('')
    try {
      const response = await fetch(`/api/admin/companies/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...(action === 'reject' ? { reason } : {}) }),
      })
      const result = (await response.json()) as { error?: { message?: string } }
      if (!response.ok) throw new Error(result.error?.message ?? 'Aggiornamento non riuscito.')
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Aggiornamento non riuscito.')
      setPending(false)
    }
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-1.5 text-sm font-medium">
        Motivazione del rifiuto
        <textarea
          className={cn(formControlClass, 'min-h-20 resize-y')}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={500}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => review('approve')}
          disabled={pending}
          className={primaryFormActionClass}
        >
          Approva
        </button>
        <button
          type="button"
          onClick={() => review('reject')}
          disabled={pending}
          className={secondaryFormActionClass}
        >
          Rifiuta
        </button>
      </div>
      <p className="text-sm text-destructive" role="status" aria-live="polite">
        {message}
      </p>
    </div>
  )
}
