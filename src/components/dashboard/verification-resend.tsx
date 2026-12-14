'use client'

import { useState } from 'react'

export function VerificationResend() {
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
      if (!response.ok) throw new Error(result.error?.message ?? 'Richiesta non riuscita.')
      setMessage(
        result.emailSent
          ? 'Email di verifica inviata.'
          : 'Non è stato possibile inviare l’email. Riprova più tardi.',
      )
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Richiesta non riuscita.')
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
        {pending ? 'Invio…' : 'Invia di nuovo'}
      </button>
      <span className="text-sm" role="status" aria-live="polite">
        {message}
      </span>
    </div>
  )
}
