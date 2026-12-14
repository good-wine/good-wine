import type { Metadata } from 'next'
import Link from 'next/link'
import { AccountRecoveryForm } from '@/components/dashboard/account-recovery-form'

export const metadata: Metadata = {
  title: 'Verifica email',
  robots: { index: false, follow: false },
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">Verifica il tuo indirizzo</h1>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">
        Il link è personale e può essere utilizzato una sola volta.
      </p>
      <AccountRecoveryForm mode="verify" token={token} />
      <Link
        className="mt-5 inline-flex min-h-10 items-center text-sm text-primary underline-offset-4 hover:underline"
        href="/accedi"
      >
        Vai all’accesso
      </Link>
    </section>
  )
}
