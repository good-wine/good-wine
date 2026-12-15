'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formControlClass, primaryFormActionClass } from '@/components/forms/form-styles'
import { useT } from '@/i18n/TProvider'
import { localizedPath } from '@/i18n/routing'

type AuthResponse = {
  redirect?: string
  emailSent?: boolean
  mfaRequired?: boolean
  challengeToken?: string
  error?: { message?: string; fields?: Record<string, string[]> }
}

function safeRedirect(value: string | null, fallback: string) {
  if (!value) return fallback
  try {
    const url = new URL(value, window.location.origin)
    return url.origin === window.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : fallback
  } catch {
    return fallback
  }
}

export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const { locale, t } = useT()
  const formRef = useRef<HTMLFormElement>(null)
  const [accountType, setAccountType] = useState<'private' | 'business'>('private')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [pending, setPending] = useState(false)
  const [mfaStep, setMfaStep] = useState(false)
  const [challengeToken, setChallengeToken] = useState('')

  useEffect(() => {
    const first = Object.keys(fieldErrors)[0]
    if (!first) return
    const field = formRef.current?.querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`)
    if (!field) return
    field.focus({ preventScroll: true })
    field.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [fieldErrors])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    setPending(true)

    if (mfaStep && mode === 'login') {
      const code = (event.currentTarget as HTMLFormElement).elements.namedItem('code')
      const response = await fetch('/api/auth/mfa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeToken,
          code: code ? (code as HTMLInputElement).value : '',
        }),
      })
      const result = (await response.json()) as AuthResponse
      setPending(false)
      if (!response.ok) {
        setError(result.error?.message ?? t('auth', 'codice-non-valido'))
        return
      }
      const fallback = localizedPath(locale, '/dashboard')
      window.location.assign(
        safeRedirect(localizedPath(locale, result.redirect ?? '/dashboard'), fallback),
      )
      return
    }

    const formData = new FormData(event.currentTarget)
    const payload =
      mode === 'login'
        ? { email: formData.get('email'), password: formData.get('password') }
        : {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword'),
            accountType,
            ...(accountType === 'business'
              ? {
                  companyName: formData.get('companyName'),
                  vatNumber: formData.get('vatNumber'),
                  billingEmail: formData.get('billingEmail'),
                  address: formData.get('address'),
                  city: formData.get('city'),
                  postalCode: formData.get('postalCode'),
                  country: 'IT',
                  taxCode: formData.get('taxCode'),
                  companyPhone: formData.get('companyPhone'),
                  sdiCode: formData.get('sdiCode'),
                  pec: formData.get('pec'),
                }
              : {}),
            privacy: formData.get('privacy') === 'on',
          }

    try {
      const response = await fetch(mode === 'login' ? '/api/auth/login' : '/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = (await response.json()) as AuthResponse
      if (!response.ok) {
        const fields = result.error?.fields ?? {}
        setFieldErrors(fields)
        const fieldMessages = Object.values(fields).flat()
        setError(
          fieldMessages.length
            ? fieldMessages.join(' ')
            : (result.error?.message ?? t('auth', 'errore-operazione')),
        )
        return
      }

      if (mode === 'login' && result.mfaRequired) {
        setChallengeToken(result.challengeToken ?? '')
        setMfaStep(true)
        setError('')
        return
      }

      const fallback = localizedPath(locale, result.redirect ?? '/dashboard')
      window.location.assign(
        mode === 'login' ? safeRedirect(next ?? null, fallback) : safeRedirect(fallback, fallback),
      )
    } catch {
      setError(t('auth', 'connessione-non-disponibile'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={submit} className="space-y-4" aria-describedby="auth-message">
      {mode === 'register' && (
        <h2 className="font-display text-xl font-bold">{t('auth', 'crea-tuo-account')}</h2>
      )}
      {mfaStep && mode === 'login' && (
        <div className="space-y-4">
          <label className="block space-y-1.5 text-sm font-medium">
            {t('auth', 'codice-verifica')}
            <input
              className={formControlClass}
              name="code"
              inputMode="numeric"
              maxLength={6}
              required
              autoComplete="one-time-code"
              placeholder="123456"
            />
          </label>
          <p className="text-sm text-muted-foreground">{t('auth', 'codice-verifica-desc')}</p>
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
        </div>
      )}

      {mode === 'register' && (
        <>
          <label className="block space-y-1.5 text-sm font-medium">
            {t('auth', 'nome-cognome')}
            <input
              className={formControlClass}
              name="name"
              autoComplete="name"
              required
              minLength={2}
            />
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{t('auth', 'tipologia-account')}</legend>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <label
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 transition-colors',
                  accountType === 'private'
                    ? 'border-primary/40 bg-primary/5 text-foreground'
                    : 'border-border bg-background text-muted-foreground hover:bg-muted/50',
                )}
              >
                <input
                  type="radio"
                  name="accountType"
                  value="private"
                  className="size-4 accent-primary"
                  checked={accountType === 'private'}
                  onChange={() => setAccountType('private')}
                />
                {t('auth', 'privato')}
              </label>
              <label
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 transition-colors',
                  accountType === 'business'
                    ? 'border-primary/40 bg-primary/5 text-foreground'
                    : 'border-border bg-background text-muted-foreground hover:bg-muted/50',
                )}
              >
                <input
                  type="radio"
                  name="accountType"
                  value="business"
                  className="size-4 accent-primary"
                  checked={accountType === 'business'}
                  onChange={() => setAccountType('business')}
                />
                {t('auth', 'azienda')}
              </label>
            </div>
          </fieldset>
          {accountType === 'business' && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm font-medium sm:col-span-2">
                {t('auth', 'ragione-sociale')}
                <input
                  className={formControlClass}
                  name="companyName"
                  autoComplete="organization"
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'partita-iva')}
                <input className={formControlClass} name="vatNumber" inputMode="numeric" required />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'email-fatturazione')}
                <input className={formControlClass} name="billingEmail" type="email" required />
              </label>
              <label className="block space-y-1.5 text-sm font-medium sm:col-span-2">
                {t('auth', 'indirizzo')}
                <input
                  className={formControlClass}
                  name="address"
                  autoComplete="street-address"
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'citta')}
                <input
                  className={formControlClass}
                  name="city"
                  autoComplete="address-level2"
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'cap')}
                <input
                  className={formControlClass}
                  name="postalCode"
                  autoComplete="postal-code"
                  required
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'codice-fiscale')}
                <input className={formControlClass} name="taxCode" />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'telefono')}
                <input
                  className={formControlClass}
                  name="companyPhone"
                  type="tel"
                  autoComplete="tel"
                />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'codice-sdi')}
                <input className={formControlClass} name="sdiCode" />
              </label>
              <label className="block space-y-1.5 text-sm font-medium">
                {t('auth', 'pec')}
                <input className={formControlClass} name="pec" type="email" />
              </label>
            </div>
          )}
        </>
      )}

      <label className="block space-y-1.5 text-sm font-medium">
        {t('auth', 'email')}
        <input
          className={formControlClass}
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </label>
      <PasswordField
        id="auth-password"
        name="password"
        label={t('auth', 'password')}
        showLabel={t('auth', 'mostra-password')}
        hideLabel={t('auth', 'nascondi-password')}
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        minLength={8}
        maxLength={128}
        required
      >
        {mode === 'register' && (
          <span className="block text-xs font-normal text-muted-foreground">
            {t('auth', 'password-aiuto')}
          </span>
        )}
      </PasswordField>
      {mode === 'register' && (
        <>
          <PasswordField
            id="auth-confirm-password"
            name="confirmPassword"
            label={t('auth', 'conferma-password')}
            showLabel={t('auth', 'mostra-password')}
            hideLabel={t('auth', 'nascondi-password')}
            autoComplete="new-password"
            minLength={8}
            required
          />
          <label className="flex items-start gap-2 text-sm">
            <input className="mt-1 size-4 accent-primary" name="privacy" type="checkbox" required />
            <span>
              {t('auth', 'privacy-prefix')}
              <Link
                className="underline underline-offset-4"
                href={localizedPath(locale, '/privacy')}
              >
                {t('auth', 'privacy-link')}
              </Link>
              .
            </span>
          </label>
        </>
      )}

      <div id="auth-message" aria-live="polite" className="space-y-2 text-sm">
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
      {mode === 'login' && (
        <p className="text-right text-sm">
          <Link
            className="inline-flex min-h-8 items-center text-primary underline-offset-4 hover:underline"
            href={localizedPath(locale, '/password-dimenticata')}
          >
            {t('auth', 'password-dimenticata')}
          </Link>
        </p>
      )}
      <button
        className={`${primaryFormActionClass} w-full`}
        type="submit"
        disabled={pending}
        aria-busy={pending}
      >
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        {pending
          ? t('auth', 'attendere')
          : mode === 'login'
            ? t('auth', 'accedi-bottone')
            : t('auth', 'crea-account-bottone')}
      </button>
    </form>
  )
}

function PasswordField({
  id,
  name,
  label,
  showLabel,
  hideLabel,
  autoComplete,
  minLength,
  maxLength,
  required,
  children,
}: {
  id: string
  name: string
  label: string
  showLabel: string
  hideLabel: string
  autoComplete: string
  minLength?: number
  maxLength?: number
  required?: boolean
  children?: ReactNode
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium">{label}</label>
      <div className="relative">
        {visible ? (
          <input
            id={`${id}-text`}
            className={formControlClass + ' pr-12'}
            name={name}
            type="text"
            autoComplete={autoComplete}
            minLength={minLength}
            maxLength={maxLength}
            required={required}
            aria-label={label}
          />
        ) : (
          <input
            id={`${id}-password`}
            className={formControlClass + ' pr-12'}
            name={name}
            type="password"
            autoComplete={autoComplete}
            minLength={minLength}
            maxLength={maxLength}
            required={required}
            aria-label={label}
          />
        )}
        <button
          type="button"
          className="absolute inset-y-0 right-1 inline-flex size-9 items-center justify-center self-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden />
          ) : (
            <Eye className="size-4" aria-hidden />
          )}
        </button>
      </div>
      {children}
    </div>
  )
}
