import { PortalShell } from '@/components/dashboard/portal-shell'
import { requireUser } from '@/lib/auth/guards'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('/dashboard')
  if (user.role === 'admin') redirect('/admin')

  return (
    <PortalShell variant="customer" userName={user.name}>
      {children}
    </PortalShell>
  )
}
