'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import {
  formControlClass,
  primaryFormActionClass,
  secondaryFormActionClass,
} from '@/components/forms/form-styles'
import { useT } from '@/i18n/TProvider'

export function AdminCompanyActions({ id }: { id: string }) {
  const router = useRouter()
  const { t } = useT()
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function review(action: 'approve' | 'reject') {
    if (action === 'reject' && reason.trim().length < 5) {
      setMessage(t('portal', 'company-reason-min'))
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
      if (!response.ok) {
        throw new Error(result.error?.message ?? t('portal', 'admin-update-failed'))
      }
      router.refresh()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t('portal', 'admin-update-failed'))
      setPending(false)
    }
  }

  return (
    <div className="space-y-3">
      <label className="block space-y-1.5 text-sm font-medium">
        {t('portal', 'company-reason-label')}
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
          {t('portal', 'company-approve')}
        </button>
        <button
          type="button"
          onClick={() => review('reject')}
          disabled={pending}
          className={secondaryFormActionClass}
        >
          {t('portal', 'company-reject')}
        </button>
      </div>
      <p className="text-sm text-destructive" role="status" aria-live="polite">
        {message}
      </p>
    </div>
  )
}
