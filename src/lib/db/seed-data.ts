import { and, eq } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import {
  appointmentReservations,
  availabilitySlots,
  bookingItems,
  bookings,
  companies,
  contactMessages,
  users,
} from './schema'
import { hashPassword } from '../auth/password'
import { env } from '../env'
import { zonedDateTimeToUtc } from '../dates'
import { formatDateKey } from '../format'
import { VAT_RATE } from '@/config/catalog'

export type SeedSummary = {
  adminCreated: boolean
  demoSeeded: boolean
  slotsCreated: number
}

function localDateKey(offsetDays: number): string {
  return formatDateKey(new Date(Date.now() + offsetDays * 86_400_000))
}

function isWeekend(dateKey: string): boolean {
  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'Europe/Rome',
  }).format(zonedDateTimeToUtc(dateKey, '12:00'))
  return weekday === 'Sat' || weekday === 'Sun'
}

async function ensureUser(
  db: DatabaseClient,
  input: {
    email: string
    name: string
    password: string
    role: 'customer' | 'admin'
    companyId?: string | null
    companyRole?: 'owner' | 'member' | null
  },
): Promise<{ id: string; created: boolean }> {
  const existing = await db.select().from(users).where(eq(users.email, input.email)).limit(1).get()
  if (existing) return { id: existing.id, created: false }
  const user = await db
    .insert(users)
    .values({
      email: input.email,
      name: input.name,
      passwordHash: await hashPassword(input.password),
      role: input.role,
      emailVerifiedAt: new Date(),
      companyId: input.companyId ?? null,
      companyRole: input.companyRole ?? null,
    })
    .returning({ id: users.id })
    .get()
  return { id: user.id, created: true }
}

async function ensureDemoCompany(
  db: DatabaseClient,
  input: {
    name: string
    vatNumber: string
    billingEmail: string
    address: string
    city: string
    postalCode: string
    status: 'pending' | 'approved'
  },
) {
  const existing = await db
    .select()
    .from(companies)
    .where(eq(companies.vatNumber, input.vatNumber))
    .limit(1)
    .get()
  if (existing) return existing
  return await db
    .insert(companies)
    .values({
      ...input,
      approvedAt: input.status === 'approved' ? new Date() : null,
    })
    .returning()
    .get()
}

export async function seedDatabase(db: DatabaseClient): Promise<SeedSummary> {
  const config = env()
  if (!config.ADMIN_PASSWORD) {
    throw new Error('Imposta ADMIN_PASSWORD prima di inizializzare l’account amministratore.')
  }
  const adminEmail = config.ADMIN_EMAIL.toLowerCase()
  const admin = await await ensureUser(db, {
    email: adminEmail,
    name: 'Giuliano Buonvino',
    password: config.ADMIN_PASSWORD,
    role: 'admin',
  })

  const demoSeeded = config.SEED_DEMO
  let slotsCreated = 0
  if (!demoSeeded) {
    return { adminCreated: admin.created, demoSeeded: false, slotsCreated }
  }

  const b2c = await await ensureUser(db, {
    email: 'cliente@example.com',
    name: 'Marta Rossi',
    password: 'ClienteDemo123!',
    role: 'customer',
  })

  const aurora = await await ensureDemoCompany(db, {
    name: 'Studio Aurora S.r.l.',
    vatNumber: '12345678901',
    billingEmail: 'amministrazione@studioaurora.example',
    address: 'Via dei Tigli 12',
    city: 'Milano',
    postalCode: '20121',
    status: 'approved',
  })
  const auroraOwner = await await ensureUser(db, {
    email: 'luca@studioaurora.example',
    name: 'Luca Bianchi',
    password: 'AziendaDemo123!',
    role: 'customer',
    companyId: aurora.id,
    companyRole: 'owner',
  })

  const verde = await await ensureDemoCompany(db, {
    name: 'Verde Costruzioni S.r.l.',
    vatNumber: '10987654321',
    billingEmail: 'contabilita@verdecostruzioni.example',
    address: 'Corso Italia 88',
    city: 'Bologna',
    postalCode: '40121',
    status: 'pending',
  })
  await await ensureUser(db, {
    email: 'elena@verdecostruzioni.example',
    name: 'Elena Verdi',
    password: 'AziendaDemo123!',
    role: 'customer',
    companyId: verde.id,
    companyRole: 'owner',
  })

  const slotStarts: Date[] = []
  for (let offset = 1; offset <= 21 && slotStarts.length < 12; offset += 1) {
    const dateKey = localDateKey(offset)
    if (isWeekend(dateKey)) continue
    for (const [start, end] of [
      ['09:00', '10:00'],
      ['11:00', '12:00'],
      ['14:30', '16:00'],
    ] as const) {
      const startsAt = zonedDateTimeToUtc(dateKey, start)
      const endsAt = zonedDateTimeToUtc(dateKey, end)
      const existing = await db
        .select({ id: availabilitySlots.id })
        .from(availabilitySlots)
        .where(and(eq(availabilitySlots.startsAt, startsAt)))
        .limit(1)
        .get()
      if (!existing) {
        await db
          .insert(availabilitySlots)
          .values({ startsAt, endsAt, status: 'open', note: null })
          .run()
        slotsCreated += 1
      }
      slotStarts.push(startsAt)
      if (slotStarts.length >= 12) break
    }
  }

  const firstSlot = await db
    .select()
    .from(availabilitySlots)
    .where(and(eq(availabilitySlots.startsAt, slotStarts[0]!)))
    .limit(1)
    .get()

  const existingDemoBooking = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(eq(bookings.reference, 'GB-DEMO-0001'))
    .limit(1)
    .get()

  if (!existingDemoBooking && firstSlot) {
    await db.transaction(async (tx) => {
      const booking = await tx
        .insert(bookings)
        .values({
          reference: 'GB-DEMO-0001',
          userId: b2c.id,
          status: 'confirmed',
          paymentStatus: 'not_required',
          totalCents: 0,
          paymentDueCents: 0,
          paidCents: 0,
          confirmedAt: new Date(),
          customerNote: 'Vorrei capire da dove partire con il mio progetto.',
        })
        .returning({ id: bookings.id })
        .get()
      const item = await tx
        .insert(bookingItems)
        .values({
          bookingId: booking.id,
          serviceSlug: 'chat-conoscitiva',
          serviceName: 'Chat conoscitiva',
          kind: 'appointment',
          quantity: 1,
          unitPriceCents: 0,
          totalCents: 0,
          vatRate: VAT_RATE,
          requiresPayment: false,
          slotId: firstSlot.id,
          scheduledStart: firstSlot.startsAt,
          scheduledEnd: new Date(firstSlot.startsAt.getTime() + 30 * 60_000),
        })
        .returning({ id: bookingItems.id })
        .get()
      await tx
        .insert(appointmentReservations)
        .values({
          slotId: firstSlot.id,
          bookingId: booking.id,
          bookingItemId: item.id,
          active: true,
        })
        .run()
    })
  }

  const existingPackage = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(eq(bookings.reference, 'GB-DEMO-0002'))
    .limit(1)
    .get()
  if (!existingPackage) {
    await db.transaction(async (tx) => {
      const booking = await tx
        .insert(bookings)
        .values({
          reference: 'GB-DEMO-0002',
          userId: auroraOwner.id,
          companyId: aurora.id,
          status: 'pending',
          paymentStatus: 'pending',
          totalCents: 45000,
          paymentDueCents: 45000,
          paidCents: 0,
          customerNote: 'Audit del gestionale interno prima del rifacimento.',
        })
        .returning({ id: bookings.id })
        .get()
      await tx
        .insert(bookingItems)
        .values({
          bookingId: booking.id,
          serviceSlug: 'audit-tecnico',
          serviceName: 'Audit tecnico',
          kind: 'package',
          quantity: 1,
          unitPriceCents: 45000,
          totalCents: 45000,
          vatRate: VAT_RATE,
          requiresPayment: true,
        })
        .run()
    })
  }

  const existingMessage = await db
    .select({ id: contactMessages.id })
    .from(contactMessages)
    .where(eq(contactMessages.email, 'prospect@example.com'))
    .limit(1)
    .get()
  if (!existingMessage) {
    await db
      .insert(contactMessages)
      .values({
        name: 'Paolo Ferrari',
        email: 'prospect@example.com',
        company: 'Ferrari Logistica',
        subject: 'Preventivo per portale clienti',
        message:
          'Buongiorno, avremmo bisogno di un portale per gestire ordini e documenti dei clienti. Possiamo sentirci questa settimana?',
        privacyAccepted: true,
      })
      .run()
  }

  return { adminCreated: admin.created, demoSeeded: true, slotsCreated }
}
