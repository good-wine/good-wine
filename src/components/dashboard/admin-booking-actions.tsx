'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { secondaryFormActionClass } from '@/components/forms/form-styles'
import { useT } from '@/i18n/TProvider'

type Props = {
  id: string
  status: string
  paymentStatus: string
  paymentDueCents: number
}

export function AdminBookingActions({ id, status, paymentStatus, paymentDueCents }: Props) {
  const router = useRouter()
  const { t } = useT()
  const [message, setMessage] = useState('')
  const [pendingAction, setPendingAction] = useState('')

  async function update(action: 'confirm' | 'cancel' | 'complete' | 'mark_paid') {
    if (action === 'cancel' && !window.confirm(t('portal', 'admin-cancel-confirm'))) return
    if (action === 'mark_paid' && !window.confirm(t('portal', 'admin-mark-paid-confirm'))) return

    setPendingAction(action)
    setMessage('')
    try {
      const response = await fetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const result = (await response.json()) as { error?: { message?: string } }
      if (!response.ok) {
        throw new Error(result.error?.message ?? t('portal', 'admin-update-failed'))
      }
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t('portal', 'admin-update-failed'))
      setPendingAction('')
    }
  }

  const actions: Array<'confirm' | 'cancel' | 'complete' | 'mark_paid'> = []
  if (status === 'pending') {
    if (paymentDueCents > 0 && paymentStatus !== 'paid') actions.push('mark_paid')
    else actions.push('confirm')
    actions.push('cancel')
  }
  if (status === 'confirmed') actions.push('complete', 'cancel')
  if (actions.length === 0) return null

  const labels = {
    confirm: t('portal', 'admin-action-confirm'),
    cancel: t('portal', 'admin-action-cancel'),
    complete: t('portal', 'admin-action-complete'),
    mark_paid: t('portal', 'admin-action-mark-paid'),
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          onClick={() => update(action)}
          disabled={Boolean(pendingAction)}
          className={secondaryFormActionClass}
        >
          {pendingAction === action ? t('portal', 'admin-action-updating') : labels[action]}
        </button>
      ))}
      <span className="text-sm text-destructive" role="status" aria-live="polite">
        {message}
      </span>
    </div>
  )
}
