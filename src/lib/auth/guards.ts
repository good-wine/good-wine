import { redirect } from 'next/navigation'
import { localizedPath, resolveLocale, type Locale } from '@/i18n/routing'
import { getSessionUser, type SessionUser } from './session'

export async function requireUser(
  localeInput: Locale | string,
  returnTo = '/dashboard',
): Promise<SessionUser> {
  const locale = resolveLocale(localeInput)
  const user = await getSessionUser()
  if (!user) {
    const next = localizedPath(locale, returnTo)
    redirect(`${localizedPath(locale, '/accedi')}?next=${encodeURIComponent(next)}`)
  }
  return user
}

export async function requireAdmin(localeInput: Locale | string): Promise<SessionUser> {
  const locale = resolveLocale(localeInput)
  const user = await requireUser(locale, '/admin')
  if (user.role !== 'admin') redirect(localizedPath(locale, '/dashboard'))
  return user
}

export async function redirectIfAuthenticated(
  localeInput: Locale | string,
  to = '/dashboard',
): Promise<void> {
  const locale = resolveLocale(localeInput)
  const user = await getSessionUser()
  if (user) redirect(localizedPath(locale, to))
}
