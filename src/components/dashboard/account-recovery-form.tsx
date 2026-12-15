'use client'

import { useState, type FormEvent } from 'react'
import { formControlClass, primaryFormActionClass } from '@/components/forms/form-styles'
import { useT } from '@/i18n/TProvider'
import { localizedPath } from '@/i18n/routing'

type Mode = 'forgot' | 'reset' | 'verify'

export function AccountRecoveryForm({ mode, token = '' }: { mode: Mode; token?: string }) {
  const { locale, t } = useT()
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
      if (!response.ok)
        throw new Error(result.error?.message ?? t('auth', 'richiesta-non-riuscita'))

      if (mode === 'forgot') {
        setMessage(t('auth', 'recupera-inviato'))
      } else {
        window.location.assign(localizedPath(locale, result.redirect ?? '/dashboard'))
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t('auth', 'richiesta-non-riuscita-riprova'),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {mode === 'forgot' && (
        <label className="block space-y-1.5 text-sm font-medium">
          {t('auth', 'recupera-email')}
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
            {t('auth', 'nuova-password')}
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
            {t('auth', 'conferma-password')}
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
        <p className="text-sm text-muted-foreground">{t('auth', 'verifica-descrizione')}</p>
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
          ? t('auth', 'attendi')
          : mode === 'forgot'
            ? t('auth', 'invia-istruzioni')
            : mode === 'reset'
              ? t('auth', 'aggiorna-password')
              : t('auth', 'verifica-bottone')}
      </button>
    </form>
  )
}
