'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Button, Card, CardContent, Checkbox, Label } from '@buonvino/react'
import { Cookie } from 'lucide-react'

const STORAGE_KEY = '_buonvino_consent'

type Consent = { analytics: boolean; ads: boolean; functional: boolean }

const defaultConsent: Consent = { analytics: false, ads: false, functional: true }

function getStoredConsent(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function subscribeConsent(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

function parseConsent(stored: string | null | undefined): Consent {
  if (!stored) return defaultConsent
  try {
    return { ...defaultConsent, ...(JSON.parse(stored) as Partial<Consent>) }
  } catch {
    return defaultConsent
  }
}

export function CookieConsent() {
  const storedConsent = useSyncExternalStore(subscribeConsent, getStoredConsent, () => undefined)
  const [reopened, setReopened] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [draftConsent, setDraftConsent] = useState<Consent | null>(null)
  const consent = draftConsent ?? parseConsent(storedConsent)
  const visible = reopened || (!dismissed && storedConsent === null)

  useEffect(() => {
    const openPreferences = () => {
      setExpanded(true)
      setReopened(true)
    }
    window.addEventListener('cookie-consent:open', openPreferences)
    return () => window.removeEventListener('cookie-consent:open', openPreferences)
  }, [])

  function save(next: Consent) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...next, savedAt: new Date().toISOString() }),
      )
      document.documentElement.dataset.consent = next.analytics || next.ads ? 'all' : 'necessary'
    } catch {
      // Se lo storage non è disponibile, il banner ricomparirà: meglio non bloccare il sito.
    }
    setDraftConsent(next)
    setDismissed(true)
    setReopened(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto w-auto max-w-4xl sm:inset-x-6 sm:bottom-6"
    >
      <Card className="border-primary/25 bg-background/95 shadow-2xl backdrop-blur-md">
        <CardContent className="space-y-3 p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 rounded-full bg-primary/10 p-1.5 text-primary" aria-hidden>
              <Cookie className="size-4" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <h2 id="cookie-title" className="font-display text-base font-bold">
                Cookie e privacy
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                I cookie tecnici sono necessari; la misurazione anonima viene attivata solo previo
                consenso.{' '}
                <Link
                  href="/cookie-policy"
                  className="inline-flex min-h-8 items-center font-medium text-primary underline underline-offset-4"
                >
                  Dettagli
                </Link>
                {' · '}
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls="cookie-preferences"
                  onClick={() => setExpanded((value) => !value)}
                  className="inline-flex min-h-8 items-center font-medium text-primary underline underline-offset-4"
                >
                  {expanded ? 'Nascondere preferenze' : 'Personalizzare'}
                </button>
                .
              </p>
            </div>
          </div>

          {expanded && (
            <div
              id="cookie-preferences"
              className="grid gap-3 rounded-lg border bg-muted/40 p-3 sm:grid-cols-2 sm:p-4"
            >
              <ConsentOption
                id="consent-necessary"
                label="Necessari"
                description="Sessione, sicurezza e preferenze. Sempre attivi."
                checked
                disabled
              />
              <ConsentOption
                id="consent-analytics"
                label="Misurazione"
                description="Statistiche aggregate e anonime."
                checked={consent.analytics}
                onChange={(value) =>
                  setDraftConsent((current) => ({
                    ...(current ?? consent),
                    analytics: value,
                  }))
                }
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
            <Button
              variant="outline"
              className="min-h-11 px-3 text-xs sm:text-sm"
              onClick={() => save({ analytics: false, ads: false, functional: true })}
            >
              Solo necessari
            </Button>
            {expanded ? (
              <Button className="min-h-11 px-3 text-xs sm:text-sm" onClick={() => save(consent)}>
                Salvare preferenze
              </Button>
            ) : (
              <Button
                className="min-h-11 px-3 text-xs sm:text-sm"
                onClick={() => save({ analytics: true, ads: false, functional: true })}
              >
                Accettare misurazione
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ConsentOption({
  id,
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  id: string
  label: string
  description: string
  checked: boolean
  disabled?: boolean
  onChange?: (value: boolean) => void
}) {
  return (
    <div className="flex items-start gap-2">
      <Checkbox
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onChange?.(value === true)}
      />
      <div className="grid gap-1">
        <Label htmlFor={id} className="text-sm">
          {label}
        </Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
