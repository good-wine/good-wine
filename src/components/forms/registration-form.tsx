'use client'

import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import {
  Button,
  Checkbox,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@buonvino/react'
import Link from 'next/link'
import { z } from 'zod'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

type Translator = (namespace: string, key: string, vars?: Record<string, string | number>) => string

function createRegistrationSchema(t: Translator) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, t('registration', 'errore-nome-min'))
      .max(80, t('registration', 'errore-nome-max')),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, t('registration', 'errore-email-required'))
      .email(t('registration', 'errore-email-invalid'))
      .max(254),
    password: z
      .string()
      .min(8, t('registration', 'errore-password-min'))
      .max(128, t('registration', 'errore-password-max'))
      .regex(/[A-Za-z]/, t('registration', 'errore-password-lettera'))
      .regex(/\d/, t('registration', 'errore-password-numero')),
    privacy: z.boolean().refine((val) => val === true, {
      message: t('registration', 'errore-privacy'),
    }),
  })
}

type RegistrationInput = z.infer<ReturnType<typeof createRegistrationSchema>>

type ApiError = {
  error?: { message?: string; fields?: Record<string, string[]> }
}

export function RegistrationForm() {
  const { locale, t } = useT()
  const schema = useMemo(() => createRegistrationSchema(t), [t])
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const form = useForm<RegistrationInput>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', privacy: false },
  })

  async function onSubmit(values: RegistrationInput) {
    setSending(true)
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          accountType: 'private',
          privacy: values.privacy === true,
        }),
      })
      const data = (await response.json()) as ApiError
      if (!response.ok) {
        const fields = data.error?.fields
        if (fields) {
          for (const [key, messages] of Object.entries(fields)) {
            if (key in values) {
              form.setError(key as keyof RegistrationInput, {
                message: messages[0],
              })
            }
          }
          const first = Object.keys(fields)[0]
          if (first) {
            form.setFocus(first as keyof RegistrationInput)
            requestAnimationFrame(() => {
              document
                .querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`)
                ?.scrollIntoView({ block: 'center', behavior: 'smooth' })
            })
          }
        }
        toast.error(data.error?.message ?? t('registration', 'registrazione-fallita'))
        return
      }
      setDone(true)
      form.reset()
      toast.success(t('registration', 'account-creato-desc'))
    } catch {
      toast.error(t('registration', 'connessione-non-disponibile'))
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center sm:p-8"
      >
        <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-primary/20 bg-background text-primary">
          <Loader2 className="size-6 animate-spin" aria-hidden />
        </span>
        <h3 className="font-display mt-4 text-xl font-bold">
          {t('registration', 'account-creato')}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t('registration', 'account-creato-desc')}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href={localizedPath(locale, '/accedi')}>
              {t('registration', 'già-account')} {t('registration', 'accendere')}
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <h2 className="font-display text-xl font-bold">{t('registration', 'title')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel id="reg-name-label">{t('registration', 'nome-cognome')}</FormLabel>
                <FormControl>
                  <Input
                    id="reg-name-input"
                    className="min-h-11 w-full rounded-lg border border-input bg-input-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
                    autoComplete="name"
                    placeholder="Marta Rossi"
                    aria-labelledby="reg-name-label"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel id="reg-email-label">{t('registration', 'email')}</FormLabel>
                <FormControl>
                  <Input
                    id="reg-email-input"
                    className="min-h-11 w-full rounded-lg border border-input bg-input-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
                    type="text"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="marta@azienda.it"
                    aria-label={t('registration', 'email')}
                    aria-labelledby="reg-email-label"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel id="reg-password-label">{t('registration', 'password')}</FormLabel>
              <FormControl>
                <Input
                  className="min-h-11 w-full rounded-lg border border-input bg-input-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  aria-labelledby="reg-password-label"
                  {...field}
                />
              </FormControl>
              <FormMessage />
              <p className="mt-1 text-xs text-muted-foreground">
                {t('registration', 'password-aiuto')}
              </p>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="privacy"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-start gap-2">
                <FormControl>
                  <Checkbox
                    checked={field.value === true}
                    onCheckedChange={(value) => field.onChange(value === true)}
                    required
                  />
                </FormControl>
                <div className="grid gap-1">
                  <FormLabel className="text-sm font-normal leading-snug">
                    {t('registration', 'privacy-prima')}{' '}
                    <Link
                      href={localizedPath(locale, '/privacy')}
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      {t('registration', 'informativa-privacy')}
                    </Link>
                    . *
                  </FormLabel>
                  <FormMessage />
                </div>
              </div>
            </FormItem>
          )}
        />
        <p className="sr-only" role="status" aria-live="polite">
          {sending ? t('registration', 'registrazione-in-corso-status') : ''}
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={sending}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
        >
          {sending ? <Loader2 className="size-4 animate-spin" /> : null}
          {sending
            ? t('registration', 'registrazione-in-corso')
            : t('registration', 'crea-account')}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {t('registration', 'campi-obbligatori')}
        </p>
        <p className="text-center text-xs text-muted-foreground">
          {t('registration', 'già-account')}{' '}
          <Link
            href={localizedPath(locale, '/accedi')}
            className="inline-flex min-h-8 items-center font-medium text-primary underline underline-offset-4 hover:underline"
          >
            {t('registration', 'accendere')}
          </Link>
        </p>
      </form>
    </Form>
  )
}
