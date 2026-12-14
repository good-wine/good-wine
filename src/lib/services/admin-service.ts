import { desc, eq } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import { companies, contactMessages, users } from '../db/schema'
import { getAdminStats, listAdminBookings } from './booking-service'
import { listCompaniesForAdmin } from './company-service'
import { listContactMessages } from './contact-service'

export async function getAdminDashboard(db: DatabaseClient) {
  const stats = await getAdminStats(db)
  const recentBookings = (await listAdminBookings(db, { limit: 6 })).rows
  const pendingCompanies = (await listCompaniesForAdmin(db, 'pending')).slice(0, 5)
  const messages = (await listContactMessages(db, { status: 'new', limit: 5 })).rows
  return { stats, recentBookings, pendingCompanies, messages }
}

export async function listRecentCompanies(db: DatabaseClient, limit = 20) {
  return await db
    .select({
      id: companies.id,
      name: companies.name,
      vatNumber: companies.vatNumber,
      status: companies.status,
      createdAt: companies.createdAt,
    })
    .from(companies)
    .orderBy(desc(companies.createdAt))
    .limit(limit)
    .all()
}

export async function listCustomers(db: DatabaseClient, limit = 100) {
  return await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      companyId: users.companyId,
      companyRole: users.companyRole,
      emailVerifiedAt: users.emailVerifiedAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(limit)
    .all()
}

export async function countPendingCompanies(db: DatabaseClient): Promise<number> {
  const rows = await db
    .select({ id: companies.id })
    .from(companies)
    .where(eq(companies.status, 'pending'))
    .all()
  return rows.length
}

export async function countNewMessages(db: DatabaseClient): Promise<number> {
  const rows = await db
    .select({ id: contactMessages.id })
    .from(contactMessages)
    .where(eq(contactMessages.status, 'new'))
    .all()
  return rows.length
}
