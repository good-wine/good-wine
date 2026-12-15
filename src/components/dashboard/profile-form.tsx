'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  formControlClass,
  primaryFormActionClass,
  secondaryFormActionClass,
} from '@/components/forms/form-styles'
import { useT } from '@/i18n/TProvider'

export function ProfileForm({ name }: { name: string }) {
  const router = useRouter()
  const { t } = useT()
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setMessage('')
    const formData = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.get('name') }),
      })
      const result = (await response.json()) as { error?: { message?: string } }
      if (!response.ok) {
        setMessage(result.error?.message ?? t('portal', 'aggiornamento-fallito'))
        return
      }
      setMessage(t('portal', 'profilo-aggiornato'))
      router.refresh()
    } catch {
      setMessage(t('portal', 'connessione-non-disponibile'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block space-y-1.5 text-sm font-medium">
        {t('portal', 'nome-cognome')}
        <input
          className={formControlClass}
          name="name"
          autoComplete="name"
          defaultValue={name}
          minLength={2}
          maxLength={80}
          required
        />
      </label>
      <button className={primaryFormActionClass} disabled={pending}>
        {pending ? t('portal', 'salvataggio-corso') : t('portal', 'salva-profilo')}
      </button>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {message}
      </p>
    </form>
  )
}

export function PasswordChangeForm() {
  const { t } = useT()
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setPending(true)
    setMessage('')
    try {
      const response = await fetch('/api/profile/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: formData.get('currentPassword'),
          password: formData.get('password'),
          confirmPassword: formData.get('confirmPassword'),
        }),
      })
      const result = (await response.json()) as { error?: { message?: string } }
      if (!response.ok) {
        setMessage(result.error?.message ?? t('portal', 'aggiornamento-fallito'))
        return
      }
      form.reset()
      setMessage(t('portal', 'password-aggiornata'))
    } catch {
      setMessage(t('portal', 'connessione-non-disponibile'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 border-t border-border pt-5">
      <h3 className="font-semibold">{t('portal', 'modifica-password')}</h3>
      <label className="block space-y-1.5 text-sm font-medium">
        {t('portal', 'password-attuale')}
        <input
          className={formControlClass}
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        {t('portal', 'nuova-password')}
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
        {t('portal', 'conferma-nuova-password')}
        <input
          className={formControlClass}
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <button className={secondaryFormActionClass} disabled={pending}>
        {pending ? t('portal', 'aggiornamento-corso') : t('portal', 'aggiornare-password')}
      </button>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {message}
      </p>
    </form>
  )
}
