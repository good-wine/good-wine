import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { listCustomers } from '@/lib/services/admin-service'
import { getTranslations } from '@/i18n/getTranslations'
import { intlLocale, resolveLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'admin' })
  return { title: t('meta-users'), robots: { index: false, follow: false } }
}

export default async function AdminUsersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'admin' })
  await requireAdmin(locale)
  const users = await listCustomers(getDb())

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{t('users-title')}</h1>
        <p className="mt-2 text-muted-foreground">
          {users.length === 1
            ? t('users-count-one', { count: users.length })
            : t('users-count-many', { count: users.length })}
        </p>
      </header>
      <div className="overflow-x-auto rounded-xl border border-border bg-background">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-semibold">{t('col-name')}</th>
              <th className="px-4 py-3 font-semibold">{t('col-email')}</th>
              <th className="px-4 py-3 font-semibold">{t('col-role')}</th>
              <th className="px-4 py-3 font-semibold">{t('col-verification')}</th>
              <th className="px-4 py-3 font-semibold">{t('col-registration')}</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr className="border-t border-border" key={user.id}>
                <td className="px-4 py-3 font-medium">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">
                  {user.role === 'admin' ? t('role-admin') : t('role-customer')}
                </td>
                <td className="px-4 py-3">
                  {user.emailVerifiedAt ? t('verified') : t('pending-verification')}
                </td>
                <td className="px-4 py-3">
                  {new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: 'medium' }).format(
                    user.createdAt,
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
