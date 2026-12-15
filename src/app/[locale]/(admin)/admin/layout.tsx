import { PortalShell } from '@/components/dashboard/portal-shell'
import { requireAdmin } from '@/lib/auth/guards'
import { resolveLocale } from '@/i18n/routing'

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const user = await requireAdmin(locale)

  return (
    <PortalShell variant="admin" userName={user.name} locale={locale}>
      {children}
    </PortalShell>
  )
}
