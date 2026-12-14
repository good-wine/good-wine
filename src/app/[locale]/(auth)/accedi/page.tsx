import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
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
  params,
}: {
  searchParams: Promise<{ next?: string }>
  params: Promise<{ locale: string }>
}) {
  const user = await getSessionUser()
  if (user) redirect(user.role === 'admin' ? '/admin' : '/dashboard')
  const { next } = await searchParams
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'auth' })

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold text-primary">{t('area-personale')}</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">{t('bentornato')}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t('accedi-desc')}</p>
      <div className="mt-6">
        <AuthForm mode="login" next={next} />
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        {t('non-hai-account')}{' '}
        <Link
          href={`/${locale}/contatti`}
          className="inline-flex min-h-8 items-center font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('crea-account')}
        </Link>
      </p>
    </section>
  )
}