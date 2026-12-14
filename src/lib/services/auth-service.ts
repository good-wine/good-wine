import { generateSecret, verifySync, generateURI } from 'otplib'
import { randomInt } from 'node:crypto'
import { and, desc, eq, isNull, lt } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import { auditLogs, authTokens, companies, mfaChallenges, sessions, users } from '../db/schema'
import { AppError, errors } from '../errors'
import { appUrl } from '../env'
import { sendMail } from '../mail'
import {
  companyApprovedEmail,
  companyRejectedEmail,
  passwordResetEmail,
  verificationEmail,
} from '../email-templates'
import { hashPassword, verifyPassword } from '../auth/password'
import { expiresIn, generateToken, hashToken } from '../auth/tokens'
import type { AcceptInvitationInput, RegisterInput } from '../validation'

export type AuthenticatedUser = typeof users.$inferSelect

async function findUserByEmail(db: DatabaseClient, email: string) {
  return await db.select().from(users).where(eq(users.email, email)).limit(1).get()
}

export async function registerUser(db: DatabaseClient, input: RegisterInput) {
  const existing = await await findUserByEmail(db, input.email)
  if (existing) {
    throw new AppError(
      'EMAIL_IN_USE',
      'Esiste già un account con questo indirizzo email. Prova ad accedere.',
      409,
    )
  }

  const passwordHash = await hashPassword(input.password)
  const rawToken = generateToken()
  const tokenHash = hashToken(rawToken)

  const result = await db.transaction(async (tx) => {
    let companyId: string | null = null
    if (input.accountType === 'business') {
      const company = await tx
        .insert(companies)
        .values({
          name: input.companyName!,
          vatNumber: input.vatNumber!,
          taxCode: input.taxCode ?? null,
          billingEmail: input.billingEmail!,
          phone: input.companyPhone ?? null,
          address: input.address!,
          city: input.city!,
          postalCode: input.postalCode!,
          country: input.country || 'IT',
          sdiCode: input.sdiCode ?? null,
          pec: input.pec ?? null,
          status: 'pending',
        })
        .returning({ id: companies.id })
        .get()
      companyId = company.id
    }

    const user = await tx
      .insert(users)
      .values({
        email: input.email,
        passwordHash,
        name: input.name,
        role: 'customer',
        companyId,
        companyRole: input.accountType === 'business' ? 'owner' : null,
      })
      .returning({ id: users.id })
      .get()

    await tx
      .insert(authTokens)
      .values({
        tokenHash,
        type: 'email_verification',
        userId: user.id,
        email: input.email,
        expiresAt: expiresIn(24, 'hours'),
      })
      .run()

    return { userId: user.id, companyId }
  })

  const mail = verificationEmail(input.name, appUrl(`/verifica-email?token=${rawToken}`))
  const sent = await sendMail({ to: input.email, ...mail })
  return { ...result, emailSent: sent.ok }
}

export async function authenticate(
  db: DatabaseClient,
  email: string,
  password: string,
): Promise<AuthenticatedUser> {
  const user = await findUserByEmail(db, email)
  if (!user) {
    await hashPassword(password)
    throw new AppError('INVALID_CREDENTIALS', 'Email o password non corretti.', 401)
  }
  const result = await verifyPassword(password, user.passwordHash)
  if (!result.valid) {
    throw new AppError('INVALID_CREDENTIALS', 'Email o password non corretti.', 401)
  }
  if (result.needsRehash) {
    const newHash = await hashPassword(password)
    await db
      .update(users)
      .set({ passwordHash: newHash, updatedAt: new Date() })
      .where(eq(users.id, user.id))
      .run()
  }
  return user
}

export async function verifyEmailToken(db: DatabaseClient, rawToken: string) {
  const tokenHash = hashToken(rawToken)
  const token = await db
    .select()
    .from(authTokens)
    .where(and(eq(authTokens.tokenHash, tokenHash), eq(authTokens.type, 'email_verification')))
    .limit(1)
    .get()

  if (!token || token.usedAt || token.expiresAt.getTime() <= Date.now()) {
    throw new AppError(
      'INVALID_TOKEN',
      'Il link di verifica non è valido o è scaduto. Accedi e richiedi un nuovo link.',
      400,
    )
  }
  if (!token.userId) throw errors.invalid('Link di verifica non valido.')

  const user = await db.transaction(async (tx) => {
    await tx.update(authTokens).set({ usedAt: new Date() }).where(eq(authTokens.id, token.id)).run()
    await tx
      .update(users)
      .set({ emailVerifiedAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, token.userId!))
      .run()
    return await tx.select().from(users).where(eq(users.id, token.userId!)).get()
  })

  if (!user) throw errors.notFound('Utente non trovato.')
  return user
}

export async function resendVerification(db: DatabaseClient, userId: string) {
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).get()
  if (!user) throw errors.notFound('Utente non trovato.')
  if (user.emailVerifiedAt) {
    throw errors.conflict('Il tuo indirizzo email è già verificato.')
  }

  const rawToken = generateToken()
  await db.transaction(async (tx) => {
    await tx
      .update(authTokens)
      .set({ usedAt: new Date() })
      .where(
        and(
          eq(authTokens.userId, user.id),
          eq(authTokens.type, 'email_verification'),
          isNull(authTokens.usedAt),
        ),
      )
      .run()
    await tx
      .insert(authTokens)
      .values({
        tokenHash: hashToken(rawToken),
        type: 'email_verification',
        userId: user.id,
        email: user.email,
        expiresAt: expiresIn(24, 'hours'),
      })
      .run()
  })

  const mail = verificationEmail(user.name, appUrl(`/verifica-email?token=${rawToken}`))
  const sent = await sendMail({ to: user.email, ...mail })
  return { emailSent: sent.ok }
}

export async function requestPasswordReset(db: DatabaseClient, email: string): Promise<void> {
  const user = await await findUserByEmail(db, email)
  if (!user) return

  const rawToken = generateToken()
  await db.transaction(async (tx) => {
    await tx
      .update(authTokens)
      .set({ usedAt: new Date() })
      .where(
        and(
          eq(authTokens.userId, user.id),
          eq(authTokens.type, 'password_reset'),
          isNull(authTokens.usedAt),
        ),
      )
      .run()
    await tx
      .insert(authTokens)
      .values({
        tokenHash: hashToken(rawToken),
        type: 'password_reset',
        userId: user.id,
        email: user.email,
        expiresAt: expiresIn(60, 'minutes'),
      })
      .run()
  })

  const mail = passwordResetEmail(user.name, appUrl(`/reimposta-password?token=${rawToken}`))
  await sendMail({ to: user.email, ...mail })
}

export async function resetPassword(
  db: DatabaseClient,
  rawToken: string,
  password: string,
): Promise<string> {
  const token = await db
    .select()
    .from(authTokens)
    .where(
      and(eq(authTokens.tokenHash, hashToken(rawToken)), eq(authTokens.type, 'password_reset')),
    )
    .limit(1)
    .get()

  if (!token || token.usedAt || token.expiresAt.getTime() <= Date.now() || !token.userId) {
    throw new AppError(
      'INVALID_TOKEN',
      'Il link di reimpostazione non è valido o è scaduto. Richiedine uno nuovo.',
      400,
    )
  }

  const passwordHash = await hashPassword(password)
  const userId = token.userId

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passwordHash, emailVerifiedAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, userId))
      .run()
    await tx.update(authTokens).set({ usedAt: new Date() }).where(eq(authTokens.id, token.id)).run()
    await tx.delete(sessions).where(eq(sessions.userId, userId)).run()
  })

  return userId
}

export async function changePassword(
  db: DatabaseClient,
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).get()
  if (!user) throw errors.notFound('Utente non trovato.')
  const { valid } = await verifyPassword(currentPassword, user.passwordHash)
  if (!valid) {
    throw new AppError('INVALID_PASSWORD', 'La password attuale non è corretta.', 422, {
      currentPassword: ['La password attuale non è corretta.'],
    })
  }
  const passwordHash = await hashPassword(newPassword)
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .run()
    await tx.delete(sessions).where(eq(sessions.userId, userId)).run()
  })
}

export async function updateProfile(
  db: DatabaseClient,
  userId: string,
  name: string,
): Promise<void> {
  await db.update(users).set({ name, updatedAt: new Date() }).where(eq(users.id, userId)).run()
}

export async function acceptInvitation(
  db: DatabaseClient,
  input: AcceptInvitationInput,
): Promise<{ userId: string; companyId: string; email: string }> {
  const token = await db
    .select()
    .from(authTokens)
    .where(
      and(
        eq(authTokens.tokenHash, hashToken(input.token)),
        eq(authTokens.type, 'company_invitation'),
      ),
    )
    .limit(1)
    .get()

  if (!token || token.usedAt || token.expiresAt.getTime() <= Date.now() || !token.companyId) {
    throw new AppError(
      'INVALID_TOKEN',
      'L’invito non è valido o è scaduto. Chiedi al titolare dell’account di inviarti un nuovo invito.',
      400,
    )
  }

  const company = await db
    .select()
    .from(companies)
    .where(eq(companies.id, token.companyId))
    .limit(1)
    .get()
  if (!company || company.status !== 'approved') {
    throw new AppError(
      'COMPANY_NOT_APPROVED',
      'L’account aziendale non è ancora approvato. Riprova dopo l’approvazione.',
      403,
    )
  }

  const existing = await await findUserByEmail(db, token.email)
  if (existing) {
    throw errors.conflict('Esiste già un account con questo indirizzo email. Accedi normalmente.')
  }

  const passwordHash = await hashPassword(input.password)
  const userId = await db.transaction(async (tx) => {
    const user = await tx
      .insert(users)
      .values({
        email: token.email,
        passwordHash,
        name: input.name,
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: token.companyId,
        companyRole: token.role ?? 'member',
      })
      .returning({ id: users.id })
      .get()
    await tx.update(authTokens).set({ usedAt: new Date() }).where(eq(authTokens.id, token.id)).run()
    return user.id
  })

  return { userId, companyId: token.companyId, email: token.email }
}

export async function getInvitationByToken(db: DatabaseClient, rawToken: string) {
  const token = await db
    .select({
      id: authTokens.id,
      email: authTokens.email,
      expiresAt: authTokens.expiresAt,
      usedAt: authTokens.usedAt,
      companyName: companies.name,
      companyStatus: companies.status,
    })
    .from(authTokens)
    .innerJoin(companies, eq(authTokens.companyId, companies.id))
    .where(
      and(eq(authTokens.tokenHash, hashToken(rawToken)), eq(authTokens.type, 'company_invitation')),
    )
    .limit(1)
    .get()

  if (!token || token.usedAt || token.expiresAt.getTime() <= Date.now()) return null
  return token
}

export async function approveCompany(
  db: DatabaseClient,
  companyId: string,
  actorUserId: string,
): Promise<void> {
  const company = await db
    .select()
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1)
    .get()
  if (!company) throw errors.notFound('Azienda non trovata.')
  if (company.status === 'approved') throw errors.conflict('L’azienda è già approvata.')

  await db
    .update(companies)
    .set({
      status: 'approved',
      approvedAt: new Date(),
      rejectionReason: null,
      updatedAt: new Date(),
    })
    .where(eq(companies.id, companyId))
    .run()

  const owner = await db
    .select()
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.companyRole, 'owner')))
    .limit(1)
    .get()

  if (owner) {
    const mail = companyApprovedEmail(company.name)
    await sendMail({ to: owner.email, ...mail })
  }
  await db
    .insert(auditLogs)
    .values({
      actorUserId,
      action: 'company.approved',
      entityType: 'company',
      entityId: companyId,
    })
    .run()
}

export async function rejectCompany(
  db: DatabaseClient,
  companyId: string,
  actorUserId: string,
  reason: string,
): Promise<void> {
  const company = await db
    .select()
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1)
    .get()
  if (!company) throw errors.notFound('Azienda non trovata.')

  await db
    .update(companies)
    .set({ status: 'rejected', rejectionReason: reason, updatedAt: new Date() })
    .where(eq(companies.id, companyId))
    .run()

  const owner = await db
    .select()
    .from(users)
    .where(and(eq(users.companyId, companyId), eq(users.companyRole, 'owner')))
    .limit(1)
    .get()
  if (owner) {
    const mail = companyRejectedEmail(company.name, reason)
    await sendMail({ to: owner.email, ...mail })
  }
  await db
    .insert(auditLogs)
    .values({
      actorUserId,
      action: 'company.rejected',
      entityType: 'company',
      entityId: companyId,
      metadata: JSON.stringify({ reason }),
    })
    .run()
}

export async function cleanupExpiredTokens(db: DatabaseClient): Promise<void> {
  await db.delete(authTokens).where(lt(authTokens.expiresAt, new Date())).run()
}

const MFA_MAX_ATTEMPTS = 3
const MFA_CHALLENGE_TTL_MS = 5 * 60 * 1000
const BACKUP_CODE_COUNT = 8
const BACKUP_CODE_LENGTH = 8
const MFA_ISSUER = 'GoodWine'

function mfaGenerateBackupCodes(): string[] {
  const codes: string[] = []
  for (let i = 0; i < BACKUP_CODE_COUNT; i += 1) {
    let code = ''
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    for (let j = 0; j < BACKUP_CODE_LENGTH; j += 1) {
      code += alphabet[randomInt(0, alphabet.length)]
    }
    codes.push(code)
  }
  return codes
}

function mfaHashBackupCodes(codes: string[]): string[] {
  return codes.map((code) => hashToken(code))
}

function mfaVerifyTotp(secret: string, code: string): boolean {
  try {
    return verifySync({ token: code, secret }).valid
  } catch {
    return false
  }
}

export async function mfaEnrollStart(
  db: DatabaseClient,
  userId: string,
  email: string,
): Promise<{ secret: string; otpauthUrl: string; backupCodes: string[] }> {
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).get()
  if (!user) throw errors.notFound('Utente non trovato.')
  if (user.totpEnabledAt) throw errors.conflict('L’autenticazione a due fattori è già attiva.')

  const secret = generateSecret()
  const otpauthUrl = generateURI({ secret, label: email, issuer: MFA_ISSUER })
  const backupCodes = mfaGenerateBackupCodes()
  const backupCodeHashes = mfaHashBackupCodes(backupCodes)

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({
        totpSecret: secret,
        totpBackupCodeHashes: JSON.stringify(backupCodeHashes),
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .run()
    const token = generateToken()
    await tx
      .insert(mfaChallenges)
      .values({
        tokenHash: hashToken(token),
        userId,
        attempts: 0,
        expiresAt: new Date(Date.now() + MFA_CHALLENGE_TTL_MS),
      })
      .run()
  })

  return { secret, otpauthUrl, backupCodes }
}

export async function mfaEnrollConfirm(
  db: DatabaseClient,
  userId: string,
  code: string,
): Promise<void> {
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).get()
  if (!user || !user.totpSecret) {
    throw errors.notFound('Nessuna iscrizione MFA in corso.')
  }

  const challenge = await db
    .select()
    .from(mfaChallenges)
    .where(eq(mfaChallenges.userId, userId))
    .orderBy(desc(mfaChallenges.createdAt))
    .limit(1)
    .get()
  if (!challenge || challenge.usedAt || challenge.expiresAt.getTime() <= Date.now()) {
    throw errors.invalid('Sfida di iscrizione scaduta o mancante. Avvia di nuovo l’iscrizione.')
  }

  if (mfaVerifyTotp(user.totpSecret, code)) {
    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          totpEnabledAt: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
        .run()
      await tx.delete(mfaChallenges).where(eq(mfaChallenges.userId, userId)).run()
    })
    return
  }

  await db
    .update(mfaChallenges)
    .set({ attempts: (challenge.attempts ?? 0) + 1 })
    .where(eq(mfaChallenges.id, challenge.id))
    .run()
  if ((challenge.attempts ?? 0) + 1 >= MFA_MAX_ATTEMPTS) {
    await db
      .update(users)
      .set({ totpSecret: null, totpBackupCodeHashes: null })
      .where(eq(users.id, userId))
      .run()
    throw errors.invalid('Troppi tentativi falliti. L’iscrizione è stata annullata.')
  }
  throw errors.invalid('Codice di verifica non corretto.')
}

export async function mfaDisable(db: DatabaseClient, userId: string, code: string): Promise<void> {
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).get()
  if (!user || !user.totpEnabledAt || !user.totpSecret) {
    throw errors.notFound('L’autenticazione a due fattori non è attiva.')
  }
  if (!mfaVerifyTotp(user.totpSecret, code)) {
    throw errors.invalid('Codice di verifica non corretto.')
  }
  await db
    .update(users)
    .set({
      totpSecret: null,
      totpEnabledAt: null,
      totpBackupCodeHashes: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .run()
}

export async function mfaLoginChallenge(
  db: DatabaseClient,
  userId: string,
): Promise<{ challengeToken: string }> {
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1).get()
  if (!user || !user.totpEnabledAt) {
    throw errors.notFound('L’utente non ha l’autenticazione a due fattori attiva.')
  }
  const token = generateToken()
  await db
    .insert(mfaChallenges)
    .values({
      tokenHash: hashToken(token),
      userId,
      attempts: 0,
      expiresAt: new Date(Date.now() + MFA_CHALLENGE_TTL_MS),
    })
    .run()
  return { challengeToken: token }
}

export async function mfaLoginVerify(
  db: DatabaseClient,
  challengeToken: string,
  code: string,
): Promise<{ userId: string }> {
  const tokenHash = hashToken(challengeToken)
  const challenge = await db
    .select()
    .from(mfaChallenges)
    .where(eq(mfaChallenges.tokenHash, tokenHash))
    .limit(1)
    .get()
  if (!challenge || challenge.usedAt || challenge.expiresAt.getTime() <= Date.now()) {
    throw errors.invalid('Sfida MFA non valida o scaduta.')
  }
  const user = await db.select().from(users).where(eq(users.id, challenge.userId)).limit(1).get()
  if (!user || !user.totpEnabledAt || !user.totpSecret) {
    throw errors.invalid('Sfida MFA non valida.')
  }

  let accepted = false
  if (mfaVerifyTotp(user.totpSecret, code)) {
    accepted = true
  } else if (user.totpBackupCodeHashes) {
    const hashes: string[] = JSON.parse(user.totpBackupCodeHashes)
    const matchIndex = hashes.findIndex((h) => h === hashToken(code))
    if (matchIndex !== -1) {
      accepted = true
      hashes.splice(matchIndex, 1)
      await db
        .update(users)
        .set({ totpBackupCodeHashes: JSON.stringify(hashes), updatedAt: new Date() })
        .where(eq(users.id, user.id))
        .run()
    }
  }

  if (!accepted) {
    await db
      .update(mfaChallenges)
      .set({ attempts: (challenge.attempts ?? 0) + 1 })
      .where(eq(mfaChallenges.id, challenge.id))
      .run()
    throw errors.invalid('Codice di verifica o di recupero non corretto.')
  }

  await db
    .update(mfaChallenges)
    .set({ usedAt: new Date() })
    .where(eq(mfaChallenges.id, challenge.id))
    .run()
  return { userId: challenge.userId }
}
