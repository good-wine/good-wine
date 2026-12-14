import { and, count, desc, eq, isNull } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import { auditLogs, authTokens, bookings, companies, users } from '../db/schema'
import { AppError, errors } from '../errors'
import { appUrl } from '../env'
import { sendMail } from '../mail'
import { invitationEmail } from '../email-templates'
import { expiresIn, generateToken, hashToken } from '../auth/tokens'
import type { CompanyProfileInput, InvitationInput } from '../validation'

export async function getCompanyDetails(db: DatabaseClient, companyId: string) {
  const company = await db
    .select()
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1)
    .get()
  if (!company) throw errors.notFound('Azienda non trovata.')

  const members = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      companyRole: users.companyRole,
      emailVerifiedAt: users.emailVerifiedAt,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.companyId, companyId))
    .orderBy(users.createdAt)
    .all()

  const invitations = (
    await db
      .select({
        id: authTokens.id,
        email: authTokens.email,
        role: authTokens.role,
        expiresAt: authTokens.expiresAt,
        createdAt: authTokens.createdAt,
      })
      .from(authTokens)
      .where(
        and(
          eq(authTokens.companyId, companyId),
          eq(authTokens.type, 'company_invitation'),
          isNull(authTokens.usedAt),
        ),
      )
      .orderBy(desc(authTokens.createdAt))
      .all()
  ).filter((invitation) => invitation.expiresAt.getTime() > Date.now())

  return { company, members, invitations }
}

export async function updateCompanyProfile(
  db: DatabaseClient,
  companyId: string,
  actorUserId: string,
  input: CompanyProfileInput,
): Promise<void> {
  const company = await db
    .select()
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1)
    .get()
  if (!company) throw errors.notFound('Azienda non trovata.')

  await db.transaction(async (tx) => {
    await tx
      .update(companies)
      .set({
        name: input.companyName,
        vatNumber: input.vatNumber,
        taxCode: input.taxCode ?? null,
        billingEmail: input.billingEmail,
        phone: input.companyPhone ?? null,
        address: input.address,
        city: input.city,
        postalCode: input.postalCode,
        country: input.country,
        sdiCode: input.sdiCode ?? null,
        pec: input.pec ?? null,
        updatedAt: new Date(),
      })
      .where(eq(companies.id, companyId))
      .run()
    await tx
      .insert(auditLogs)
      .values({
        actorUserId,
        action: 'company.updated',
        entityType: 'company',
        entityId: companyId,
      })
      .run()
  })
}

export async function inviteMember(
  db: DatabaseClient,
  options: {
    companyId: string
    actorUserId: string
    input: InvitationInput
  },
) {
  const company = await db
    .select()
    .from(companies)
    .where(eq(companies.id, options.companyId))
    .limit(1)
    .get()
  if (!company) throw errors.notFound('Azienda non trovata.')
  if (company.status !== 'approved') {
    throw errors.forbidden(
      'Puoi invitare colleghi solo dopo l’approvazione dell’account aziendale.',
    )
  }

  const actor = await db
    .select()
    .from(users)
    .where(eq(users.id, options.actorUserId))
    .limit(1)
    .get()
  if (!actor || actor.companyId !== company.id || actor.companyRole !== 'owner') {
    throw errors.forbidden('Solo il titolare dell’account può invitare nuovi utenti.')
  }

  const existingUser = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, options.input.email))
    .limit(1)
    .get()
  if (existingUser) {
    throw errors.conflict('Esiste già un account con questo indirizzo email.')
  }

  const existingInvite = await db
    .select({ id: authTokens.id })
    .from(authTokens)
    .where(
      and(
        eq(authTokens.companyId, company.id),
        eq(authTokens.email, options.input.email),
        eq(authTokens.type, 'company_invitation'),
        isNull(authTokens.usedAt),
      ),
    )
    .limit(1)
    .get()
  if (existingInvite) {
    throw errors.conflict('Esiste già un invito in sospeso per questo indirizzo email.')
  }

  const rawToken = generateToken()
  const invitationId = await db.transaction(async (tx) => {
    const invitation = await tx
      .insert(authTokens)
      .values({
        tokenHash: hashToken(rawToken),
        type: 'company_invitation',
        companyId: company.id,
        invitedByUserId: actor.id,
        email: options.input.email,
        role: options.input.role,
        expiresAt: expiresIn(7, 'days'),
      })
      .returning({ id: authTokens.id })
      .get()
    await tx
      .insert(auditLogs)
      .values({
        actorUserId: actor.id,
        action: 'company.invitation_created',
        entityType: 'company',
        entityId: company.id,
        metadata: JSON.stringify({ email: options.input.email, role: options.input.role }),
      })
      .run()
    return invitation.id
  })

  const mail = invitationEmail({
    email: options.input.email,
    companyName: company.name,
    inviterName: actor.name,
    url: appUrl(`/invito/${rawToken}`),
  })
  const sent = await sendMail({ to: options.input.email, ...mail })
  return { invitationId, emailSent: sent.ok }
}

export async function revokeInvitation(
  db: DatabaseClient,
  options: { companyId: string; actorUserId: string; invitationId: string },
): Promise<void> {
  const invitation = await db
    .select()
    .from(authTokens)
    .where(
      and(
        eq(authTokens.id, options.invitationId),
        eq(authTokens.companyId, options.companyId),
        eq(authTokens.type, 'company_invitation'),
      ),
    )
    .limit(1)
    .get()
  if (!invitation) throw errors.notFound('Invito non trovato.')
  if (invitation.usedAt) throw errors.conflict('L’invito è già stato utilizzato.')

  await db
    .update(authTokens)
    .set({ usedAt: new Date() })
    .where(eq(authTokens.id, invitation.id))
    .run()
  await db
    .insert(auditLogs)
    .values({
      actorUserId: options.actorUserId,
      action: 'company.invitation_revoked',
      entityType: 'company',
      entityId: options.companyId,
      metadata: JSON.stringify({ email: invitation.email }),
    })
    .run()
}

export async function removeMember(
  db: DatabaseClient,
  options: { companyId: string; actorUserId: string; memberId: string },
): Promise<void> {
  if (options.actorUserId === options.memberId) {
    throw errors.invalid('Non puoi rimuovere il tuo stesso account dall’azienda.')
  }
  const member = await db
    .select()
    .from(users)
    .where(and(eq(users.id, options.memberId), eq(users.companyId, options.companyId)))
    .limit(1)
    .get()
  if (!member) throw errors.notFound('Utente non trovato nell’azienda.')
  if (member.companyRole === 'owner') {
    throw errors.forbidden('Non puoi rimuovere il titolare dell’account aziendale.')
  }

  const activeBookings = await db
    .select({ total: count() })
    .from(bookings)
    .where(and(eq(bookings.userId, member.id), eq(bookings.companyId, options.companyId)))
    .get()

  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ companyId: null, companyRole: null, updatedAt: new Date() })
      .where(eq(users.id, member.id))
      .run()
    await tx
      .insert(auditLogs)
      .values({
        actorUserId: options.actorUserId,
        action: 'company.member_removed',
        entityType: 'company',
        entityId: options.companyId,
        metadata: JSON.stringify({
          memberId: member.id,
          email: member.email,
          previousBookings: activeBookings?.total ?? 0,
        }),
      })
      .run()
  })
}

export async function listCompaniesForAdmin(
  db: DatabaseClient,
  status?: 'pending' | 'approved' | 'rejected',
) {
  const rows = await db
    .select({
      id: companies.id,
      name: companies.name,
      vatNumber: companies.vatNumber,
      billingEmail: companies.billingEmail,
      status: companies.status,
      createdAt: companies.createdAt,
      approvedAt: companies.approvedAt,
      rejectionReason: companies.rejectionReason,
    })
    .from(companies)
    .where(status ? eq(companies.status, status) : undefined)
    .all()
  return (
    await Promise.all(
      rows.map(async (company) => {
        const memberCountRow = await db
          .select({ total: count() })
          .from(users)
          .where(eq(users.companyId, company.id))
          .get()
        const memberCount = memberCountRow?.total ?? 0
        return { ...company, memberCount }
      }),
    )
  ).sort((a, b) => {
    const priority = { pending: 0, approved: 1, rejected: 2 }
    return priority[a.status] - priority[b.status] || b.createdAt.getTime() - a.createdAt.getTime()
  })
}

export async function getCompanyWithMembersForAdmin(db: DatabaseClient, companyId: string) {
  const company = await db
    .select()
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1)
    .get()
  if (!company) return null
  const members = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      companyRole: users.companyRole,
      emailVerifiedAt: users.emailVerifiedAt,
    })
    .from(users)
    .where(eq(users.companyId, companyId))
    .all()
  return { ...company, members }
}

export function assertCompanyOwner(
  actor: { companyId: string | null; companyRole: 'owner' | 'member' | null },
  companyId: string,
) {
  if (actor.companyId !== companyId || actor.companyRole !== 'owner') {
    throw new AppError(
      'FORBIDDEN',
      'Solo il titolare dell’account può eseguire questa operazione.',
      403,
    )
  }
}
