import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import Link from 'next/link'
import { AccountRecoveryForm } from '@/components/dashboard/account-recovery-form'

export const metadata: Metadata = {
  title: 'Verifica email',
  robots: { index: false, follow: false },
}

export default async function VerifyEmailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ token?: string }>
}) {
  const { locale } = await params
  const { token } = await searchParams
  const t = await getTranslations({ locale, namespace: 'auth' })

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">{t('verifica-h1')}</h1>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">
        {t('verifica-desc')}
      </p>
      <AccountRecoveryForm mode="verify" token={token} />
      <Link
        className="mt-5 inline-flex min-h-10 items-center text-sm text-primary underline-offset-4 hover:underline"
        href={`/${locale}/accedi`}
      >
        {t('vai-accesso')}
      </Link>
    </section>
  )
}