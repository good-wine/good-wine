import type { Metadata } from 'next'
import { AdminCompanyActions } from '@/components/dashboard/admin-company-actions'
import { requireAdmin } from '@/lib/auth/guards'
import { getDb } from '@/lib/db/client'
import { listCompaniesForAdmin } from '@/lib/services/company-service'
import { getTranslations } from '@/i18n/getTranslations'
import { intlLocale, resolveLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'admin' })
  return { title: t('meta-companies'), robots: { index: false, follow: false } }
}

export default async function AdminCompaniesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const t = await getTranslations({ locale, namespace: 'admin' })
  await requireAdmin(locale)
  const companies = await listCompaniesForAdmin(getDb(), 'pending')

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
          {t('companies-title')}
        </h1>
        <p className="mt-2 text-muted-foreground">{t('companies-desc')}</p>
      </header>
      {companies.length ? (
        <ul className="space-y-4">
          {companies.map((company) => (
            <li
              className="grid gap-5 rounded-xl border border-border bg-background p-5 lg:grid-cols-[1fr_0.8fr]"
              key={company.id}
            >
              <div>
                <h2 className="font-display text-xl font-bold">{company.name}</h2>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">{t('vat-label')}</dt>
                    <dd>{company.vatNumber}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t('billing-email')}</dt>
                    <dd>{company.billingEmail}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t('linked-accounts')}</dt>
                    <dd>{company.memberCount}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t('requested-at')}</dt>
                    <dd>
                      {new Intl.DateTimeFormat(intlLocale(locale), {
                        dateStyle: 'medium',
                      }).format(company.createdAt)}
                    </dd>
                  </div>
                </dl>
              </div>
              <AdminCompanyActions id={company.id} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-border bg-background p-6 text-muted-foreground">
          {t('companies-empty')}
        </p>
      )}
    </div>
  )
}
