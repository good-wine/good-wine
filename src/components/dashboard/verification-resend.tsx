'use client'

import { useState } from 'react'
import { useT } from '@/i18n/TProvider'

export function VerificationResend() {
  const { t } = useT()
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function resend() {
    setPending(true)
    setMessage('')
    try {
      const response = await fetch('/api/auth/resend-verification', { method: 'POST' })
      const result = (await response.json()) as {
        emailSent?: boolean
        error?: { message?: string }
      }
      if (!response.ok) {
        throw new Error(result.error?.message ?? t('portal', 'verification-request-failed'))
      }
      setMessage(
        result.emailSent
          ? t('portal', 'verification-sent')
          : t('portal', 'verification-send-failed'),
      )
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : t('portal', 'verification-request-failed'),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={resend}
        disabled={pending}
        className="min-h-10 rounded-lg border border-current px-3 text-sm font-semibold disabled:opacity-60"
      >
        {pending ? t('portal', 'resending') : t('portal', 'resend')}
      </button>
      <span className="text-sm" role="status" aria-live="polite">
        {message}
      </span>
    </div>
  )
}
