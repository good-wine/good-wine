'use client'

import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowRight, CheckCircle2, Loader2, Send } from 'lucide-react'
import {
  Button,
  Checkbox,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Textarea,
  cn,
} from '@buonvino/react'
import Link from 'next/link'
import { contactSchema, type ContactFormValues, type ContactInput } from '@/lib/validation'
import {
  formControlClass,
  primaryFormActionClass,
  secondaryFormActionClass,
} from '@/components/forms/form-styles'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

type ApiError = { error?: { message?: string; fields?: Record<string, string[]> } }

export function ContactForm({ defaultService }: { defaultService?: string }) {
  const { locale, t } = useT()
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const form = useForm<ContactFormValues, unknown, ContactInput>({
    resolver: zodResolver(contactSchema) as Resolver<ContactFormValues, unknown, ContactInput>,
    defaultValues: {
      name: '',
      email: '',
      company: '',
      phone: '',
      subject: defaultService
        ? t('contact-form', 'oggetto-prefisso', { service: defaultService })
        : '',
      message: '',
      privacy: false,
      website: '',
    },
  })

  async function onSubmit(values: ContactInput) {
    setSending(true)
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = (await response.json()) as ApiError
      if (!response.ok) {
        const fields = data.error?.fields
        if (fields) {
          for (const [key, messages] of Object.entries(fields)) {
            if (key in values) {
              form.setError(key as keyof ContactInput, { message: messages[0] })
            }
          }
          const first = Object.keys(fields)[0]
          if (first) {
            form.setFocus(first as keyof ContactFormValues)
            requestAnimationFrame(() => {
              document
                .querySelector<HTMLElement>(`[name="${CSS.escape(first)}"]`)
                ?.scrollIntoView({ block: 'center', behavior: 'smooth' })
            })
          }
        }
        toast.error(data.error?.message ?? t('contact-form', 'errore-invio'))
        return
      }
      setDone(true)
      form.reset()
      toast.success(t('contact-form', 'messaggio-inviato'))
    } catch {
      toast.error(t('contact-form', 'connessione-non-disponibile'))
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
          <CheckCircle2 className="size-6" aria-hidden />
        </span>
        <h3 className="font-display mt-4 text-xl font-bold">
          {t('contact-form', 'messaggio-ricevuto')}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t('contact-form', 'messaggio-ricevuto-desc')}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button asChild className={primaryFormActionClass}>
            <Link href={localizedPath(locale, '/servizi')}>
              {t('contact-form', 'scopri-servizi')}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => setDone(false)}
            className={secondaryFormActionClass}
          >
            {t('contact-form', 'invia-altro')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('contact-form', 'nome-cognome')}</FormLabel>
                <FormControl>
                  <Input
                    className={formControlClass}
                    autoComplete="name"
                    placeholder="Marta Rossi"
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
                <FormLabel>{t('contact-form', 'email')}</FormLabel>
                <FormControl>
                  <Input
                    className={formControlClass}
                    type="email"
                    autoComplete="email"
                    placeholder="marta@azienda.it"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('contact-form', 'azienda')}</FormLabel>
                <FormControl>
                  <Input
                    className={formControlClass}
                    autoComplete="organization"
                    placeholder={t('contact-form', 'placeholder-azienda')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t('contact-form', 'telefono')}</FormLabel>
                <FormControl>
                  <Input
                    className={formControlClass}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+39 ..."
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
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('contact-form', 'oggetto')}</FormLabel>
              <FormControl>
                <Input
                  className={formControlClass}
                  placeholder={t('contact-form', 'placeholder-oggetto')}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => {
            const count = (field.value ?? '').length
            return (
              <FormItem>
                <FormLabel>{t('contact-form', 'messaggio')}</FormLabel>
                <FormControl>
                  <Textarea
                    className={`${formControlClass} min-h-32 resize-y`}
                    rows={6}
                    maxLength={4000}
                    placeholder={t('contact-form', 'placeholder-messaggio')}
                    {...field}
                  />
                </FormControl>
                <FormDescription className="flex items-center justify-between gap-4">
                  <span>{t('contact-form', 'contesto-aiuto')}</span>
                  <span
                    className={cn(
                      'shrink-0 tabular-nums',
                      count > 3800 && 'font-medium text-primary',
                    )}
                  >
                    {count}/4000
                  </span>
                </FormDescription>
                <FormMessage />
              </FormItem>
            )
          }}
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
                    {t('contact-form', 'privacy-prefix')}{' '}
                    <Link
                      href={localizedPath(locale, '/privacy')}
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      {t('contact-form', 'privacy-link')}
                    </Link>
                    . *
                  </FormLabel>
                  <FormMessage />
                </div>
              </div>
            </FormItem>
          )}
        />
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...form.register('website')}
        />
        <p className="sr-only" role="status" aria-live="polite">
          {sending ? t('contact-form', 'invio-in-corso-status') : ''}
        </p>
        <Button type="submit" size="lg" disabled={sending} className={primaryFormActionClass}>
          {sending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {sending ? t('contact-form', 'invio-in-corso') : t('contact-form', 'inviare-messaggio')}
        </Button>
        <p className="text-xs text-muted-foreground">{t('contact-form', 'campi-obbligatori')}</p>
      </form>
    </Form>
  )
}
