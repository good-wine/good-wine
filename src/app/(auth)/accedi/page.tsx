import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/dashboard/auth-form'
import { getSessionUser } from '@/lib/auth/session'

export const metadata: Metadata = {
  title: 'Accedi',
  robots: { index: false, follow: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const user = await getSessionUser()
  if (user) redirect(user.role === 'admin' ? '/admin' : '/dashboard')
  const { next } = await searchParams

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold text-primary">Area personale</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Bentornato</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Accedi per consultare le tue prenotazioni e i pagamenti.
      </p>
      <div className="mt-6">
        <AuthForm mode="login" next={next} />
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        Non hai un account?{' '}
        <Link
          href="/contatti"
          className="inline-flex min-h-8 items-center font-semibold text-primary underline-offset-4 hover:underline"
        >
          Crea un account
        </Link>
      </p>
    </section>
  )
}
