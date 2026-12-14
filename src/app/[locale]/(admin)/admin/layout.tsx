import { PortalShell } from '@/components/dashboard/portal-shell'
import { requireAdmin } from '@/lib/auth/guards'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin()

  return (
    <PortalShell variant="admin" userName={user.name}>
      {children}
    </PortalShell>
  )
}
