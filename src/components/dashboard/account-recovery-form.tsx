'use client'

import { useState, type FormEvent } from 'react'
import { formControlClass, primaryFormActionClass } from '@/components/forms/form-styles'

type Mode = 'forgot' | 'reset' | 'verify'

export function AccountRecoveryForm({ mode, token = '' }: { mode: Mode; token?: string }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    setError('')
    const formData = new FormData(event.currentTarget)

    const endpoint =
      mode === 'forgot'
        ? '/api/auth/forgot-password'
        : mode === 'reset'
          ? '/api/auth/reset-password'
          : '/api/auth/verify-email'
    const payload =
      mode === 'forgot'
        ? { email: formData.get('email') }
        : mode === 'verify'
          ? { token }
          : {
              token,
              password: formData.get('password'),
              confirmPassword: formData.get('confirmPassword'),
            }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = (await response.json()) as {
        redirect?: string
        error?: { message?: string }
      }
      if (!response.ok) throw new Error(result.error?.message ?? 'Richiesta non riuscita.')

      if (mode === 'forgot') {
        setMessage('Se l’indirizzo è associato a un account, riceverai le istruzioni via email.')
      } else {
        window.location.assign(result.redirect ?? '/dashboard')
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Richiesta non riuscita. Riprova.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {mode === 'forgot' && (
        <label className="block space-y-1.5 text-sm font-medium">
          Email dell’account
          <input
            className={formControlClass}
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>
      )}
      {mode === 'reset' && (
        <>
          <label className="block space-y-1.5 text-sm font-medium">
            Nuova password
            <input
              className={formControlClass}
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            Conferma password
            <input
              className={formControlClass}
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
        </>
      )}
      {mode === 'verify' && (
        <p className="text-sm text-muted-foreground">
          Conferma il tuo indirizzo email per attivare tutte le funzioni dell’account.
        </p>
      )}
      <p className="text-sm text-destructive" role="alert" aria-live="polite">
        {error}
      </p>
      <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
        {message}
      </p>
      <button
        className={`${primaryFormActionClass} w-full`}
        disabled={pending || (mode !== 'forgot' && token.length < 20)}
      >
        {pending
          ? 'Attendi…'
          : mode === 'forgot'
            ? 'Invia le istruzioni'
            : mode === 'reset'
              ? 'Aggiorna password'
              : 'Verifica email'}
      </button>
    </form>
  )
}
