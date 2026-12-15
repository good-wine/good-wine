import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedPath, resolveLocale } from '@/i18n/routing'
import Link from 'next/link'
import { AccountRecoveryForm } from '@/components/dashboard/account-recovery-form'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'auth' })
  return {
    title: t('reimposta-title'),
    robots: { index: false, follow: false },
  }
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ token?: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const { token } = await searchParams
  const t = await getTranslations({ locale, namespace: 'auth' })

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">{t('reimposta-h1')}</h1>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">{t('reimposta-desc')}</p>
      <AccountRecoveryForm mode="reset" token={token} />
      <Link
        className="mt-5 inline-flex min-h-10 items-center text-sm text-primary underline-offset-4 hover:underline"
        href={localizedPath(locale, '/accedi')}
      >
        {t('torna-accesso-breve')}
      </Link>
    </section>
  )
}
