'use client'

import { useState } from 'react'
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

const registrationSchema = z.object({
  name: z.string().trim().min(2, 'Inserisci almeno 2 caratteri.').max(80, 'Massimo 80 caratteri.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Inserisci l’indirizzo email.')
    .email('Inserisci un indirizzo email valido.')
    .max(254),
  password: z
    .string()
    .min(8, 'La password deve avere almeno 8 caratteri.')
    .max(128, 'La password è troppo lunga.')
    .regex(/[A-Za-z]/, 'La password deve contenere almeno una lettera.')
    .regex(/\d/, 'La password deve contenere almeno un numero.'),
  privacy: z.boolean().refine((val) => val === true, {
    message: 'Devi accettare l’informativa privacy.',
  }),
})

type RegistrationInput = z.infer<typeof registrationSchema>

type ApiError = {
  error?: { message?: string; fields?: Record<string, string[]> }
}

export function RegistrationForm() {
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const form = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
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
        toast.error(
          data.error?.message ??
            'La registrazione non è andata a buon fine. Si prega di ripetere l’operazione.',
        )
        return
      }
      setDone(true)
      form.reset()
      toast.success(
        'Account creato. È stato inviato un messaggio di verifica all’indirizzo indicato: si prega di controllare la posta in arrivo, inclusa la cartella posta indesiderata, per attivare l’accesso.',
      )
    } catch {
      toast.error('Connessione non disponibile. Si prega di riprovare tra breve.')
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
        <h3 className="font-display mt-4 text-xl font-bold">Account creato con successo</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Si prega di controllare la propria posta elettronica e fare clic sul link di verifica per
          attivare l’account. Sarà quindi possibile accedere alla chat e contattare direttamente il
          titolare.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/accedi">Si dispone già di un account? Accedere</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <h2 className="font-display text-xl font-bold">Crea il tuo account</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel id="reg-name-label">Nome e cognome *</FormLabel>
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
                <FormLabel id="reg-email-label">Email *</FormLabel>
                <FormControl>
                  <Input
                    id="reg-email-input"
                    className="min-h-11 w-full rounded-lg border border-input bg-input-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50"
                    type="text"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="marta@azienda.it"
                    aria-label="Email"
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
              <FormLabel id="reg-password-label">Password *</FormLabel>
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
                Almeno otto caratteri, inclusa almeno una lettera e un numero.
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
                    Dichiaro di aver letto e di accettare l’{' '}
                    <Link
                      href="/privacy"
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      informativa sulla privacy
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
          {sending ? 'Registrazione in corso' : ''}
        </p>
        <Button
          type="submit"
          size="lg"
          disabled={sending}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 w-full"
        >
          {sending ? <Loader2 className="size-4 animate-spin" /> : null}
          {sending ? 'Registrazione in corso…' : 'Crea il mio account'}
        </Button>
        <p className="text-xs text-muted-foreground text-center">
          I campi contrassegnati da * sono obbligatori. I dati forniti verranno utilizzati
          esclusivamente per la creazione dell’account e per rispondere alle richieste inoltrate.
        </p>
        <p className="text-xs text-muted-foreground text-center">
          Si dispone già di un account?{' '}
          <Link
            href="/accedi"
            className="inline-flex min-h-8 items-center font-medium text-primary underline underline-offset-4 hover:underline"
          >
            Accedere
          </Link>
        </p>
      </form>
    </Form>
  )
}
