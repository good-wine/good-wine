'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { LoaderCircle, Lock, Key, CheckCircle, Copy } from 'lucide-react'
import {
  formControlClass,
  primaryFormActionClass,
  secondaryFormActionClass,
} from '@/components/forms/form-styles'
import QRCode from 'qrcode'

type MfaStep = 'off' | 'enrolling' | 'confirm' | 'active' | 'error'

export function MfaSettings({ user }: { user: { email: string; mfaEnabled: boolean } }) {
  const [step, setStep] = useState<MfaStep>(user.mfaEnabled ? 'active' : 'off')
  const [secret, setSecret] = useState('')
  const [otpauthUrl, setOtpauthUrl] = useState('')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (otpauthUrl) {
      QRCode.toDataURL(otpauthUrl, { margin: 2, width: 240 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(''))
    }
  }, [otpauthUrl])

  async function api(path: string, body: unknown) {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(
        (result as { error?: { message?: string } }).error?.message ?? 'Operazione fallita.',
      )
    }
    return result
  }

  async function startEnroll(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      const result = await api('/api/profile/mfa/enroll', {})
      setSecret(result.secret as string)
      setOtpauthUrl(result.otpauthUrl as string)
      setBackupCodes((result.backupCodes as string[]) ?? [])
      setStep('confirm')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Impossibile avviare l’iscrizione.')
    } finally {
      setPending(false)
    }
  }

  async function confirmEnroll(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      await api('/api/profile/mfa/confirm', { code })
      setStep('active')
      setCode('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Codice non valido. Si prega di riprovare.')
    } finally {
      setPending(false)
    }
  }

  async function disableMfa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      await api('/api/profile/mfa/disable', { code })
      setStep('off')
      setCode('')
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Impossibile disattivare. Si prega di riprovare.',
      )
    } finally {
      setPending(false)
    }
  }

  const copySecret = () => {
    navigator.clipboard.writeText(secret)
  }

  if (step === 'off') {
    return (
      <section
        className="rounded-xl border border-border bg-background p-5 sm:p-6 mt-5"
        aria-labelledby="mfa-title"
      >
        <h2 id="mfa-title" className="flex items-center gap-2 font-display text-xl font-bold">
          <Lock className="size-5 text-primary" aria-hidden />
          Autenticazione a due fattori
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Aggiungi un secondo passaggio di verifica al tuo account (solo amministratori).
        </p>
        <div className="mt-5">
          <form onSubmit={startEnroll} className="space-y-3">
            <button
              className={`${primaryFormActionClass} w-full flex items-center justify-center gap-2`}
              disabled={pending}
              aria-busy={pending}
            >
              {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
              Attiva l’autenticazione a due fattori
            </button>
          </form>
        </div>
      </section>
    )
  }

  if (step === 'enrolling') {
    return (
      <section
        className="rounded-xl border border-border bg-background p-5 sm:p-6 mt-5"
        aria-labelledby="mfa-title"
      >
        <h2 id="mfa-title" className="flex items-center gap-2 font-display text-xl font-bold">
          <Key className="size-5 text-primary" aria-hidden />
          Configura l’app authenticator
        </h2>
        <form onSubmit={startEnroll} className="space-y-4">
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 items-start">
            <div>
              <p className="text-sm font-medium mb-1">Scansiona questo QR con la tua app:</p>
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR code MFA"
                  className="rounded-xl border border-border"
                />
              ) : (
                <div className="h-48 flex items-center justify-center border border-dashed border-border rounded-xl">
                  {pending ? (
                    <LoaderCircle className="size-6 animate-spin" />
                  ) : (
                    'QR in caricamento…'
                  )}
                </div>
              )}
              <p className="mt-2 text-sm text-muted-foreground">
                Oppure inserisci manualmente questa chiave:
              </p>
              <div className="flex gap-2">
                <input
                  className={formControlClass}
                  value={secret}
                  readOnly
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={copySecret}
                  className={secondaryFormActionClass}
                  title="Copia chiave"
                  aria-label="Copia chiave segreta"
                >
                  <Copy className="size-4" aria-hidden />
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">
                Codici di recupero (salvali in un posto sicuro):
              </p>
              <div className="flex gap-2 flex-wrap">
                {backupCodes.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-1 rounded border border-border bg-muted text-sm font-mono"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-4">
            <label className="block space-y-1.5 text-sm font-medium">
              Codice di verifica (6 cifre)
              <input
                className={formControlClass}
                name="code"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="one-time-code"
                placeholder="123456"
                required
              />
            </label>
            <button
              className={`${primaryFormActionClass} w-full`}
              type="submit"
              disabled={pending || code.length !== 6}
              aria-busy={pending}
            >
              {pending ? 'Verifica…' : 'Conferma e attiva'}
            </button>
          </div>
        </form>
      </section>
    )
  }

  if (step === 'confirm') {
    return (
      <section
        className="rounded-xl border border-border bg-background p-5 sm:p-6 mt-5"
        aria-labelledby="mfa-title"
      >
        <h2 id="mfa-title" className="flex items-center gap-2 font-display text-xl font-bold">
          <Key className="size-5 text-primary" aria-hidden />
          Conferma l’attivazione
        </h2>
        <form onSubmit={confirmEnroll} className="space-y-4">
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Inserisci il codice generato dalla tua app authenticator per completare l’attivazione.
          </p>
          <div className="pt-4">
            <label className="block space-y-1.5 text-sm font-medium">
              Codice di verifica (6 cifre)
              <input
                className={formControlClass}
                name="code"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="one-time-code"
                placeholder="123456"
                required
              />
            </label>
            <button
              className={`${primaryFormActionClass} w-full`}
              type="submit"
              disabled={pending || code.length !== 6}
              aria-busy={pending}
            >
              {pending ? 'Verifica…' : 'Conferma e attiva'}
            </button>
          </div>
        </form>
      </section>
    )
  }

  // active
  return (
    <section
      className="rounded-xl border border-border bg-background p-5 sm:p-6 mt-5"
      aria-labelledby="mfa-title"
    >
      <h2 id="mfa-title" className="flex items-center gap-2 font-display text-xl font-bold">
        <CheckCircle className="size-5 text-primary" aria-hidden />
        Autenticazione a due fattori
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        L’autenticazione a due fattori è attiva. Ad ogni accesso ti verrà chiesto il codice
        dell’app.
      </p>
      <div className="mt-5">
        <form onSubmit={disableMfa} className="space-y-3">
          <label className="block space-y-1.5 text-sm font-medium">
            Codice di verifica corrente
            <input
              className={formControlClass}
              name="code"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoComplete="one-time-code"
              placeholder="123456"
              required
            />
          </label>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <button
            className="w-full flex items-center justify-center gap-2 border border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20"
            type="submit"
            disabled={pending || code.length !== 6}
            aria-busy={pending}
          >
            {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
            Disattiva l’autenticazione a due fattori
          </button>
        </form>
      </div>
    </section>
  )
}
