import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest'
import { getDb, getDbBundle, runMigrations } from '../../db/client'
import { approveCompany, rejectCompany } from '../auth-service'
import { generateTokenPair } from '../../auth/tokens'
import { companies, users, authTokens } from '../../db/schema'
import { eq } from 'drizzle-orm'

let db: ReturnType<typeof getDb>

beforeAll(async () => {
  const bundle = getDbBundle()
  db = bundle.db
  await runMigrations(bundle, './drizzle')
})

async function createTestCompany(ownerId: string) {
  const result = await db
    .insert(companies)
    .values({
      name: 'Test SRL',
      vatNumber: '12345678901',
      taxCode: 'TSTSRL80A01H501U',
      billingEmail: 'admin@test.it',
      phone: '+39 02 1234567',
      address: 'Via Roma 1',
      city: 'Milano',
      postalCode: '20100',
      country: 'IT',
      sdiCode: 'ABC1234',
      pec: 'test@pec.it',
      status: 'pending',
    })
    .returning({ id: companies.id })
    .get()

  await db
    .update(users)
    .set({ companyId: result.id, companyRole: 'owner' })
    .where(eq(users.id, ownerId))
    .run()

  return await db.select().from(companies).where(eq(companies.id, result.id)).limit(1).get()
}

async function getCompanyByUser(userId: string) {
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).get()
  if (!user || !user.companyId) return null
  return await db.select().from(companies).where(eq(companies.id, user.companyId)).limit(1).get()
}

describe('company service', () => {
  let ownerId: string
  let memberId: string

  beforeEach(async () => {
    vi.clearAllMocks()
    await db.delete(companies).run()
    await db.delete(users).run()

    const ownerResult = await db
      .insert(users)
      .values({
        email: `owner-${Date.now()}@test.it`,
        name: 'Owner User',
        passwordHash: 'hash',
        role: 'customer',
        emailVerifiedAt: new Date(),
      })
      .returning({ id: users.id })
      .get()
    ownerId = ownerResult.id

    const memberResult = await db
      .insert(users)
      .values({
        email: `member-${Date.now()}@test.it`,
        name: 'Member User',
        passwordHash: 'hash',
        role: 'customer',
        emailVerifiedAt: new Date(),
      })
      .returning({ id: users.id })
      .get()
    memberId = memberResult.id
  })

  it('should create company with pending status', async () => {
    const company = await createTestCompany(ownerId)
    expect(company?.id).toBeDefined()
    expect(company?.status).toBe('pending')

    const member = await db.select().from(users).where(eq(users.id, ownerId)).limit(1).get()
    expect(member).toBeDefined()
    expect(member?.companyId).toBe(company?.id)
    expect(member?.companyRole).toBe('owner')
  })

  it('should approve company', async () => {
    const company = await createTestCompany(ownerId)

    await approveCompany(db, company!.id, ownerId)

    const updated = await db
      .select()
      .from(companies)
      .where(eq(companies.id, company!.id))
      .limit(1)
      .get()
    expect(updated?.status).toBe('approved')

    const user = await db.select().from(users).where(eq(users.id, ownerId)).limit(1).get()
    expect(user?.companyId).toBe(company!.id)
    expect(user?.companyRole).toBe('owner')
  })

  it('should reject company', async () => {
    const company = await createTestCompany(ownerId)

    await rejectCompany(db, company!.id, ownerId, 'Dati non validi')

    const updated = await db
      .select()
      .from(companies)
      .where(eq(companies.id, company!.id))
      .limit(1)
      .get()
    expect(updated?.status).toBe('rejected')
  })

  it('should get company by user', async () => {
    const company = await createTestCompany(ownerId)

    const found = await getCompanyByUser(ownerId)
    expect(found).not.toBeNull()
    expect(found?.id).toBe(company!.id)

    const notFound = await getCompanyByUser(memberId)
    expect(notFound).toBeNull()
  })

  it('should allow adding member to approved company', async () => {
    const company = await createTestCompany(ownerId)

    await approveCompany(db, company!.id, ownerId)

    const { hash } = generateTokenPair()
    const invitation = await db
      .insert(authTokens)
      .values({
        tokenHash: hash,
        type: 'company_invitation',
        userId: null,
        companyId: company!.id,
        invitedByUserId: ownerId,
        email: 'new@test.it',
        role: 'member',
        expiresAt: new Date(Date.now() + 86400000),
        createdAt: new Date(),
      })
      .run()

    expect(invitation.lastInsertRowid).toBeDefined()
  })
})
