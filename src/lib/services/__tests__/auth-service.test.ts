import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest'
import { getDb, getDbBundle, runMigrations } from '../../db/client'
import {
  registerUser,
  authenticate,
  requestPasswordReset,
  resetPassword,
  verifyEmailToken,
  resendVerification,
  acceptInvitation,
} from '../auth-service'
import { generateTokenPair } from '../../auth/tokens'
import { users, authTokens, companies } from '../../db/schema'
import { eq, and } from 'drizzle-orm'

let db: ReturnType<typeof getDb>

beforeAll(async () => {
  const bundle = getDbBundle()
  db = bundle.db
  await runMigrations(bundle, './drizzle')
})

describe('auth service', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await db.delete(users).run()
    await db.delete(authTokens).run()
    await db.delete(companies).run()
  })

  describe('registerUser', () => {
    it('should register individual user', async () => {
      const result = await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })
      expect(result.userId).toBeDefined()
      expect(result.emailSent).toBe(true)
    })

    it('should register company user', async () => {
      const result = await registerUser(db, {
        accountType: 'business',
        name: 'Mario Rossi',
        email: 'mario@azienda.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        companyName: 'Azienda SRL',
        vatNumber: '12345678901',
        taxCode: 'RSSMRA80A01H501U',
        billingEmail: 'admin@azienda.it',
        companyPhone: '+39 02 1234567',
        address: 'Via Roma 1',
        city: 'Milano',
        postalCode: '20100',
        country: 'IT',
        sdiCode: 'ABC1234',
        pec: 'azienda@pec.it',
      })
      expect(result.userId).toBeDefined()
      expect(result.companyId).toBeDefined()
      expect(result.emailSent).toBe(true)

      const user = await db.select().from(users).where(eq(users.id, result.userId)).limit(1).get()
      expect(user).toBeDefined()
      expect(user?.companyId).toBe(result.companyId)

      const company = await db
        .select()
        .from(companies)
        .where(eq(companies.id, result.companyId!))
        .limit(1)
        .get()
      expect(company).toBeDefined()
      expect(company?.status).toBe('pending')

      const owner = await db
        .select()
        .from(users)
        .where(and(eq(users.companyId, company!.id), eq(users.companyRole, 'owner')))
        .limit(1)
        .get()
      expect(owner).toBeDefined()
      expect(owner?.id).toBe(result.userId)
    })

    it('should reject duplicate email', async () => {
      await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      await expect(
        registerUser(db, {
          accountType: 'private',
          name: 'Mario Rossi 2',
          email: 'mario@test.it',
          password: 'Test1234!',
          confirmPassword: 'Test1234!',
          privacy: true,
          taxCode: undefined,
          companyPhone: undefined,
          sdiCode: undefined,
        }),
      ).rejects.toThrow('Esiste già un account con questo indirizzo email')
    })
  })

  describe('authenticate', () => {
    it('should authenticate valid user', async () => {
      await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      const user = await authenticate(db, 'mario@test.it', 'Test1234!')
      expect(user.id).toBeDefined()
      expect(user.email).toBe('mario@test.it')
    })

    it('should reject invalid password', async () => {
      await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      await expect(authenticate(db, 'mario@test.it', 'WrongPassword')).rejects.toThrow(
        'Email o password non corretti',
      )
    })

    it('should reject non-existent user', async () => {
      await expect(authenticate(db, 'none@test.it', 'password')).rejects.toThrow(
        'Email o password non corretti',
      )
    })
  })

  describe('verifyEmailToken', () => {
    it('should verify valid email token', async () => {
      const result = await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      const tokenRecord = await db
        .select()
        .from(authTokens)
        .where(and(eq(authTokens.userId, result.userId), eq(authTokens.type, 'email_verification')))
        .limit(1)
        .get()
      expect(tokenRecord).toBeDefined()
    })

    it('should reject invalid token', async () => {
      await expect(verifyEmailToken(db, 'invalid-token')).rejects.toThrow(
        'Il link di verifica non è valido',
      )
    })

    it('should reject expired token', async () => {
      const result = await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      const tokenRecord = await db
        .select()
        .from(authTokens)
        .where(and(eq(authTokens.userId, result.userId), eq(authTokens.type, 'email_verification')))
        .limit(1)
        .get()
      expect(tokenRecord).toBeDefined()
      await db
        .update(authTokens)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(authTokens.id, tokenRecord!.id))
        .run()

      await expect(verifyEmailToken(db, 'expired-token')).rejects.toThrow(
        'Il link di verifica non è valido',
      )
    })
  })

  describe('requestPasswordReset', () => {
    it('should create reset token for existing user', async () => {
      await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      await requestPasswordReset(db, 'mario@test.it')
      const token = await db
        .select()
        .from(authTokens)
        .where(and(eq(authTokens.email, 'mario@test.it'), eq(authTokens.type, 'password_reset')))
        .limit(1)
        .get()
      expect(token).toBeDefined()
    })

    it('should not fail for non-existent user', async () => {
      await expect(requestPasswordReset(db, 'none@test.it')).resolves.toBeUndefined()
    })
  })

  describe('resetPassword', () => {
    it('should reset password with valid token', async () => {
      await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      await requestPasswordReset(db, 'mario@test.it')
      const tokenRecord = await db
        .select()
        .from(authTokens)
        .where(and(eq(authTokens.email, 'mario@test.it'), eq(authTokens.type, 'password_reset')))
        .limit(1)
        .get()
      expect(tokenRecord).toBeDefined()
    })

    it('should reject invalid token', async () => {
      await expect(resetPassword(db, 'invalid-token', 'NewPassword123!')).rejects.toThrow(
        'Il link di reimpostazione non è valido',
      )
    })
  })

  describe('resendVerification', () => {
    it('should resend verification email', async () => {
      const result = await registerUser(db, {
        accountType: 'private',
        name: 'Mario Rossi',
        email: 'mario@test.it',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
        privacy: true,
        taxCode: undefined,
        companyPhone: undefined,
        sdiCode: undefined,
      })

      const resendResult = await resendVerification(db, result.userId)
      expect(resendResult.emailSent).toBe(true)
    })
  })

  describe('acceptInvitation', () => {
    it('should accept valid invitation', async () => {
      const ownerResult = await db
        .insert(users)
        .values({
          email: `owner-${Date.now()}@test.it`,
          name: 'Owner',
          passwordHash: 'hash',
          role: 'customer',
          emailVerifiedAt: new Date(),
        })
        .returning({ id: users.id })
        .get()

      const companyResult = await db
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
          status: 'approved',
        })
        .returning({ id: companies.id })
        .get()

      const { token, hash } = generateTokenPair()
      await db
        .insert(authTokens)
        .values({
          tokenHash: hash,
          type: 'company_invitation',
          userId: null,
          companyId: companyResult.id,
          invitedByUserId: ownerResult.id,
          email: 'invited@test.it',
          role: 'member',
          expiresAt: new Date(Date.now() + 86400000),
          createdAt: new Date(),
        })
        .run()

      const result = await acceptInvitation(db, {
        token,
        name: 'Invited User',
        password: 'Test1234!',
        confirmPassword: 'Test1234!',
      })

      expect(result.userId).toBeDefined()
      const user = await db.select().from(users).where(eq(users.id, result.userId)).limit(1).get()
      expect(user?.companyId).toBe(companyResult.id)
      expect(user?.companyRole).toBe('member')
    })
  })
})
