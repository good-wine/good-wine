import { redirect } from 'next/navigation'
import { getSessionUser, type SessionUser } from './session'

export async function requireUser(returnTo?: string): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) {
    redirect(returnTo ? `/accedi?next=${encodeURIComponent(returnTo)}` : '/accedi')
  }
  return user
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser('/admin')
  if (user.role !== 'admin') redirect('/dashboard')
  return user
}

export async function redirectIfAuthenticated(to = '/dashboard'): Promise<void> {
  const user = await getSessionUser()
  if (user) redirect(to)
}
