import { PortalShell } from '@/components/dashboard/portal-shell'
import { requireUser } from '@/lib/auth/guards'
import { resolveLocale } from '@/i18n/routing'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const user = await requireUser(locale, '/dashboard')
  if (user.role === 'admin') redirect(`/${locale}/admin`)

  return (
    <PortalShell variant="customer" userName={user.name} locale={locale}>
      {children}
    </PortalShell>
  )
}
