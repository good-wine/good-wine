import type { Metadata } from 'next'
import Link from 'next/link'
import { AccountRecoveryForm } from '@/components/dashboard/account-recovery-form'

export const metadata: Metadata = {
  title: 'Recupera password',
  robots: { index: false, follow: false },
}

export default function ForgotPasswordPage() {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">Recupera la password</h1>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">
        Inserisci l’email dell’account. Se esiste, riceverai un link per impostare una nuova
        password.
      </p>
      <AccountRecoveryForm mode="forgot" />
      <Link
        className="mt-5 inline-flex min-h-10 items-center text-sm text-primary underline-offset-4 hover:underline"
        href="/accedi"
      >
        Torna all’accesso
      </Link>
    </section>
  )
}
