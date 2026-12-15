import { createHmac, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { and, eq, ne } from 'drizzle-orm'
import { getDb } from '../db/client'
import { companies, sessions, users } from '../db/schema'
import { getMessages } from '@/i18n/messages'
import type { Locale } from '@/i18n/routing'
import { env } from '../env'

export type SessionUser = {
  id: string
  email: string
  name: string
  role: 'customer' | 'admin'
  emailVerifiedAt: Date | null
  mfaEnabled: boolean
  companyId: string | null
  companyRole: 'owner' | 'member' | null
  company: {
    id: string
    name: string
    status: 'pending' | 'approved' | 'rejected'
    vatNumber: string
    billingEmail: string
  } | null
}

function cookieName() {
  return env().NODE_ENV === 'production' ? '__Host-gb_session' : 'gb_session'
}

function sessionIdFromToken(token: string) {
  return createHmac('sha256', env().SESSION_SECRET).update(token).digest('hex')
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env().NODE_ENV === 'production' || env().APP_URL.startsWith('https://'),
    sameSite: 'lax' as const,
    path: '/',
    maxAge: env().SESSION_TTL_DAYS * 24 * 60 * 60,
  }
}

export async function createSession(userId: string, userAgent?: string | null): Promise<void> {
  const db = getDb()
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + env().SESSION_TTL_DAYS * 86_400_000)
  const store = await cookies()
  const previous = store.get(cookieName())?.value
  if (previous) {
    await db
      .delete(sessions)
      .where(eq(sessions.id, sessionIdFromToken(previous)))
      .run()
  }
  await db
    .insert(sessions)
    .values({
      id: sessionIdFromToken(token),
      userId,
      expiresAt,
      userAgent: userAgent?.slice(0, 255) ?? null,
    })
    .run()
  store.set(cookieName(), token, cookieOptions())
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies()
  const token = store.get(cookieName())?.value
  if (!token) return null

  const db = getDb()
  const sessionId = sessionIdFromToken(token)
  const rows = await db
    .select({
      sessionExpiresAt: sessions.expiresAt,
      sessionLastUsedAt: sessions.lastUsedAt,
      userId: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      emailVerifiedAt: users.emailVerifiedAt,
      totpEnabledAt: users.totpEnabledAt,
      companyId: users.companyId,
      companyRole: users.companyRole,
      companyName: companies.name,
      companyStatus: companies.status,
      companyVatNumber: companies.vatNumber,
      companyBillingEmail: companies.billingEmail,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .leftJoin(companies, eq(users.companyId, companies.id))
    .where(eq(sessions.id, sessionId))
    .limit(1)
    .all()

  const row = rows[0]
  if (!row) return null

  if (row.sessionExpiresAt.getTime() <= Date.now()) {
    await db.delete(sessions).where(eq(sessions.id, sessionId)).run()
    return null
  }

  if (Date.now() - row.sessionLastUsedAt.getTime() > 3_600_000) {
    await db
      .update(sessions)
      .set({ lastUsedAt: new Date() })
      .where(eq(sessions.id, sessionId))
      .run()
  }

  return {
    id: row.userId,
    email: row.email,
    name: row.name,
    role: row.role,
    emailVerifiedAt: row.emailVerifiedAt,
    mfaEnabled: !!row.totpEnabledAt,
    companyId: row.companyId,
    companyRole: row.companyRole,
    company:
      row.companyId && row.companyName
        ? {
            id: row.companyId,
            name: row.companyName,
            status: row.companyStatus ?? 'pending',
            vatNumber: row.companyVatNumber ?? '',
            billingEmail: row.companyBillingEmail ?? '',
          }
        : null,
  }
})

export async function destroySession(): Promise<void> {
  const store = await cookies()
  const token = store.get(cookieName())?.value
  if (token) {
    getDb()
      .delete(sessions)
      .where(eq(sessions.id, sessionIdFromToken(token)))
      .run()
  }
  store.delete(cookieName())
}

export async function deleteAllUserSessions(userId: string): Promise<void> {
  await getDb().delete(sessions).where(eq(sessions.userId, userId)).run()
}

export async function deleteOtherSessions(userId: string, currentTokenHash: string): Promise<void> {
  getDb()
    .delete(sessions)
    .where(and(eq(sessions.userId, userId), ne(sessions.id, currentTokenHash)))
    .run()
}

export function accountType(user: SessionUser | null): 'b2c' | 'b2b' {
  return user?.company?.status === 'approved' ? 'b2b' : 'b2c'
}

export function canBook(
  user: SessionUser,
  locale: Locale = 'it',
): { allowed: boolean; reason?: string } {
  const portal = (getMessages(locale).portal ?? {}) as Record<string, string>
  if (!user.emailVerifiedAt) {
    return {
      allowed: false,
      reason:
        portal['cannot-book-unverified'] ?? 'Verifica il tuo indirizzo email prima di prenotare.',
    }
  }
  if (user.company && user.company.status === 'pending') {
    return {
      allowed: false,
      reason:
        portal['cannot-book-company-pending'] ??
        'L’account aziendale è in attesa di approvazione. Riceverai un’email appena sarà attivo.',
    }
  }
  if (user.company && user.company.status === 'rejected') {
    return {
      allowed: false,
      reason:
        portal['cannot-book-company-rejected'] ??
        'L’account aziendale non è stato approvato. Scrivi a Giuliano per chiarimenti.',
    }
  }
  return { allowed: true }
}
