import { randomBytes } from 'node:crypto'
import { and, count, desc, eq, gte, inArray, like, lte, or, sql } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import {
  appointmentReservations,
  auditLogs,
  availabilitySlots,
  bookingItems,
  bookings,
  companies,
  users,
} from '../db/schema'
import type { Booking, BookingItem } from '../db/schema'
import { AppError, errors } from '../errors'
import { env } from '../env'
import { getService, isAppointment, priceFor, VAT_RATE } from '@/config/catalog'
import { canBook, type SessionUser } from '../auth/session'
import { addMinutes } from '../dates'
import { formatDateTime } from '../format'
import { sendMail } from '../mail'
import {
  bookingCancelledEmail,
  bookingConfirmedEmail,
  newBookingAdminEmail,
} from '../email-templates'
import type { BookingCreateInput, BookingUpdateInput } from '../validation'

export type BookingDetails = Booking & {
  items: BookingItem[]
  customer: { id: string; name: string; email: string } | null
  companyName: string | null
}

export type AdminBookingRow = Booking & {
  customerName: string
  customerEmail: string
  companyName: string | null
  itemCount: number
}

const CANCELLABLE_STATUSES = ['pending', 'confirmed'] as const

function generateReference(): string {
  return `GB-${new Date().getFullYear()}-${randomBytes(4).toString('hex').toUpperCase()}`
}

async function uniqueReference(db: DatabaseClient): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reference = generateReference()
    const existing = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(eq(bookings.reference, reference))
      .limit(1)
      .get()
    if (!existing) return reference
  }
  throw new AppError('REFERENCE_ERROR', 'Impossibile generare un codice prenotazione.', 500)
}

async function hydrate(db: DatabaseClient, rows: Booking[]): Promise<BookingDetails[]> {
  if (rows.length === 0) return []
  const items = await db
    .select()
    .from(bookingItems)
    .where(
      inArray(
        bookingItems.bookingId,
        rows.map((row) => row.id),
      ),
    )
    .all()
  const customerIds = [...new Set(rows.map((row) => row.userId))]
  const customers = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .where(inArray(users.id, customerIds))
    .all()
  const customerById = new Map(customers.map((customer) => [customer.id, customer]))
  return rows.map((row) => ({
    ...row,
    items: items.filter((item) => item.bookingId === row.id),
    customer: customerById.get(row.userId) ?? null,
    companyName: null,
  }))
}

export async function getBookingDetails(
  db: DatabaseClient,
  bookingId: string,
): Promise<BookingDetails | null> {
  const booking = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1).get()
  if (!booking) return null
  const [details] = await await hydrate(db, [booking])
  if (!details) return null
  if (booking.companyId) {
    const company = await db
      .select({ name: companies.name })
      .from(companies)
      .where(eq(companies.id, booking.companyId))
      .limit(1)
      .get()
    details.companyName = company?.name ?? null
  }
  return details
}

export function canAccessBooking(
  actor: Pick<SessionUser, 'id' | 'role' | 'companyId'>,
  booking: Pick<Booking, 'userId' | 'companyId'>,
): boolean {
  if (actor.role === 'admin') return true
  if (booking.userId === actor.id) return true
  return Boolean(actor.companyId && booking.companyId === actor.companyId)
}

export async function getBookingForActor(
  db: DatabaseClient,
  actor: SessionUser,
  bookingId: string,
): Promise<BookingDetails> {
  const details = await await getBookingDetails(db, bookingId)
  if (!details || !canAccessBooking(actor, details)) {
    throw errors.notFound('Prenotazione non trovata.')
  }
  return details
}

function assertCustomerCutoff(details: BookingDetails) {
  if (!CANCELLABLE_STATUSES.includes(details.status as (typeof CANCELLABLE_STATUSES)[number])) {
    throw errors.conflict('Questa prenotazione non può più essere modificata.')
  }
  const scheduled = details.items
    .map((item) => item.scheduledStart)
    .filter((date): date is Date => Boolean(date))
  const cutoffMs = env().BOOKING_CUTOFF_HOURS * 3_600_000
  const next = scheduled.sort((a, b) => a.getTime() - b.getTime())[0]
  if (next && next.getTime() - Date.now() < cutoffMs) {
    throw errors.conflict(
      `Non è possibile modificare o annullare una prenotazione a meno di ${env().BOOKING_CUTOFF_HOURS} ore dall’appuntamento. Contatta Giuliano.`,
    )
  }
}

export async function listBookingsForUser(
  db: DatabaseClient,
  actor: SessionUser,
  options: { status?: Booking['status']; limit?: number } = {},
): Promise<BookingDetails[]> {
  const access = actor.companyId
    ? or(eq(bookings.userId, actor.id), eq(bookings.companyId, actor.companyId))
    : eq(bookings.userId, actor.id)
  const conditions = [access]
  if (options.status) conditions.push(eq(bookings.status, options.status))
  const rows = await db
    .select()
    .from(bookings)
    .where(and(...conditions))
    .orderBy(desc(bookings.createdAt))
    .limit(options.limit ?? 100)
    .all()
  return await hydrate(db, rows)
}

export type CreateBookingResult = {
  booking: BookingDetails
  paymentDueCents: number
  paymentRequired: boolean
}

export async function createBooking(
  db: DatabaseClient,
  actor: SessionUser,
  input: BookingCreateInput,
): Promise<CreateBookingResult> {
  const bookingPermission = canBook(actor)
  if (!bookingPermission.allowed) {
    throw new AppError(
      'BOOKING_NOT_ALLOWED',
      bookingPermission.reason ?? 'Non puoi prenotare.',
      403,
    )
  }

  const accountType = actor.company?.status === 'approved' ? 'b2b' : 'b2c'
  const cutoffMs = env().BOOKING_CUTOFF_HOURS * 3_600_000
  const seenSlots = new Set<string>()

  const prepared = await Promise.all(
    input.items.map(async (item) => {
      const service = getService(item.serviceSlug)
      if (!service) {
        throw errors.invalid(`Il servizio "${item.serviceSlug}" non è disponibile.`)
      }
      const quantity = item.quantity ?? 1
      if (quantity < service.minQuantity || quantity > service.maxQuantity) {
        throw errors.invalid(
          `La quantità per ${service.name} deve essere tra ${service.minQuantity} e ${service.maxQuantity}.`,
        )
      }
      if ((quantity - service.minQuantity) % service.quantityStep !== 0) {
        throw errors.invalid(`La quantità per ${service.name} non è valida.`)
      }

      const unitPriceCents = priceFor(service, accountType)
      const totalCents = unitPriceCents * quantity
      let slot: typeof availabilitySlots.$inferSelect | null = null

      if (isAppointment(service)) {
        if (!item.slotId) {
          throw errors.invalid(`Seleziona uno slot per ${service.name}.`, {
            items: [`Seleziona uno slot per ${service.name}.`],
          })
        }
        if (seenSlots.has(item.slotId)) {
          throw errors.conflict('Hai selezionato lo stesso slot più volte.')
        }
        seenSlots.add(item.slotId)
        slot =
          (await db
            .select()
            .from(availabilitySlots)
            .where(eq(availabilitySlots.id, item.slotId))
            .limit(1)
            .get()) ?? null
        if (!slot) throw errors.conflict('Lo slot selezionato non esiste più.')
        if (slot.status !== 'open') throw errors.conflict('Lo slot selezionato non è disponibile.')
        if (slot.startsAt.getTime() - Date.now() < cutoffMs) {
          throw errors.conflict('Lo slot selezionato è troppo vicino: scegline un altro.')
        }
        const duration = service.durationMinutes ?? 30
        if (slot.endsAt.getTime() - slot.startsAt.getTime() < duration * 60_000) {
          throw errors.conflict('Lo slot selezionato è troppo breve per questo servizio.')
        }
        const reserved = await db
          .select({ id: appointmentReservations.id })
          .from(appointmentReservations)
          .where(
            and(
              eq(appointmentReservations.slotId, slot.id),
              eq(appointmentReservations.active, true),
            ),
          )
          .limit(1)
          .get()
        if (reserved) throw errors.conflict('Lo slot selezionato è appena stato prenotato.')
      } else if (item.slotId) {
        throw errors.invalid(`${service.name} non richiede uno slot.`)
      }

      return { service, quantity, unitPriceCents, totalCents, slot }
    }),
  )

  const totalCents = prepared.reduce((sum, item) => sum + item.totalCents, 0)
  const paymentDueCents = prepared.reduce(
    (sum, item) => sum + (item.service.requiresPayment ? item.totalCents : 0),
    0,
  )
  const paymentRequired = paymentDueCents > 0

  try {
    const bookingId = await db.transaction(async (tx) => {
      const booking = await tx
        .insert(bookings)
        .values({
          reference: await await uniqueReference(tx as unknown as DatabaseClient),
          userId: actor.id,
          companyId: actor.companyId,
          status: 'pending',
          paymentStatus: paymentRequired ? 'pending' : 'not_required',
          totalCents,
          paymentDueCents,
          paidCents: 0,
          currency: 'EUR',
          customerNote: input.customerNote ?? null,
        })
        .returning({ id: bookings.id })
        .get()

      for (const item of prepared) {
        const scheduledStart = item.slot ? item.slot.startsAt : null
        const scheduledEnd =
          item.slot && item.service.durationMinutes
            ? addMinutes(item.slot.startsAt, item.service.durationMinutes)
            : null
        const bookingItem = await tx
          .insert(bookingItems)
          .values({
            bookingId: booking.id,
            serviceSlug: item.service.slug,
            serviceName: item.service.name,
            kind: item.service.kind,
            quantity: item.quantity,
            unitPriceCents: item.unitPriceCents,
            totalCents: item.totalCents,
            vatRate: VAT_RATE,
            requiresPayment: item.service.requiresPayment,
            slotId: item.slot?.id ?? null,
            scheduledStart,
            scheduledEnd,
          })
          .returning({ id: bookingItems.id })
          .get()

        if (item.slot) {
          await tx
            .insert(appointmentReservations)
            .values({
              slotId: item.slot.id,
              bookingId: booking.id,
              bookingItemId: bookingItem.id,
              active: true,
            })
            .run()
        }
      }

      await tx
        .insert(auditLogs)
        .values({
          actorUserId: actor.id,
          action: 'booking.created',
          entityType: 'booking',
          entityId: booking.id,
          metadata: JSON.stringify({ totalCents, paymentDueCents, items: input.items }),
        })
        .run()

      return booking.id
    })

    const details = await await getBookingDetails(db, bookingId)
    if (!details) throw new AppError('BOOKING_ERROR', 'Prenotazione non salvata.', 500)

    const scheduled = details.items.find((item) => item.scheduledStart)
    const mail = newBookingAdminEmail({
      reference: details.reference,
      customerName: actor.name,
      customerEmail: actor.email,
      companyName: details.companyName,
      totalCents: details.totalCents,
      paymentDueCents: details.paymentDueCents,
      items: details.items.map((item) => ({
        name: item.serviceName,
        quantity: item.quantity,
        totalCents: item.totalCents,
      })),
      scheduled: scheduled?.scheduledStart ? formatDateTime(scheduled.scheduledStart) : null,
      note: details.customerNote,
    })
    await sendMail({ to: env().CONTACT_TO_EMAIL ?? env().ADMIN_EMAIL, ...mail })

    return { booking: details, paymentDueCents, paymentRequired }
  } catch (error) {
    if (error instanceof Error && /UNIQUE constraint failed/.test(error.message)) {
      throw errors.conflict('Lo slot selezionato è appena stato prenotato. Aggiorna e riprova.')
    }
    throw error
  }
}

export async function updateBookingForCustomer(
  db: DatabaseClient,
  actor: SessionUser,
  bookingId: string,
  input: BookingUpdateInput,
): Promise<BookingDetails> {
  const details = await await getBookingForActor(db, actor, bookingId)
  assertCustomerCutoff(details)

  const reschedule = input.reschedule ?? []
  for (const change of reschedule) {
    const item = details.items.find((candidate) => candidate.id === change.itemId)
    if (!item) throw errors.invalid('Voce di prenotazione non trovata.')
    if (item.kind !== 'appointment') {
      throw errors.invalid('Solo gli appuntamenti possono essere riprogrammati.')
    }
    const service = getService(item.serviceSlug)
    const slot = await db
      .select()
      .from(availabilitySlots)
      .where(eq(availabilitySlots.id, change.slotId))
      .limit(1)
      .get()
    if (!slot || slot.status !== 'open') throw errors.conflict('Lo slot scelto non è disponibile.')
    if (slot.startsAt.getTime() - Date.now() < env().BOOKING_CUTOFF_HOURS * 3_600_000) {
      throw errors.conflict('Lo slot scelto è troppo vicino: scegline un altro.')
    }
    if (
      slot.endsAt.getTime() - slot.startsAt.getTime() <
      (service?.durationMinutes ?? 30) * 60_000
    ) {
      throw errors.conflict('Lo slot scelto è troppo breve per questo servizio.')
    }
    const reserved = await db
      .select({ id: appointmentReservations.id })
      .from(appointmentReservations)
      .where(
        and(eq(appointmentReservations.slotId, slot.id), eq(appointmentReservations.active, true)),
      )
      .limit(1)
      .get()
    if (reserved) throw errors.conflict('Lo slot scelto è appena stato prenotato.')
  }

  try {
    await db.transaction(async (tx) => {
      if (input.customerNote !== undefined) {
        await tx
          .update(bookings)
          .set({ customerNote: input.customerNote || null, updatedAt: new Date() })
          .where(eq(bookings.id, bookingId))
          .run()
      }
      for (const change of reschedule) {
        const item = details.items.find((candidate) => candidate.id === change.itemId)!
        const slot = await tx
          .select()
          .from(availabilitySlots)
          .where(eq(availabilitySlots.id, change.slotId))
          .limit(1)
          .get()
        if (!slot) throw errors.notFound('Slot non trovato.')
        const service = getService(item.serviceSlug)
        await tx
          .update(appointmentReservations)
          .set({ active: false, releasedAt: new Date() })
          .where(
            and(
              eq(appointmentReservations.bookingItemId, item.id),
              eq(appointmentReservations.active, true),
            ),
          )
          .run()
        await tx
          .insert(appointmentReservations)
          .values({
            slotId: slot.id,
            bookingId,
            bookingItemId: item.id,
            active: true,
          })
          .run()
        await tx
          .update(bookingItems)
          .set({
            slotId: slot.id,
            scheduledStart: slot.startsAt,
            scheduledEnd: addMinutes(slot.startsAt, service?.durationMinutes ?? 30),
          })
          .where(eq(bookingItems.id, item.id))
          .run()
      }
      await tx
        .insert(auditLogs)
        .values({
          actorUserId: actor.id,
          action: 'booking.updated',
          entityType: 'booking',
          entityId: bookingId,
          metadata: JSON.stringify(input),
        })
        .run()
    })
  } catch (error) {
    if (error instanceof Error && /UNIQUE constraint failed/.test(error.message)) {
      throw errors.conflict('Lo slot scelto è appena stato prenotato. Aggiorna e riprova.')
    }
    throw error
  }

  return await getBookingForActor(db, actor, bookingId)
}

export async function cancelBookingForCustomer(
  db: DatabaseClient,
  actor: SessionUser,
  bookingId: string,
): Promise<BookingDetails> {
  const details = await await getBookingForActor(db, actor, bookingId)
  assertCustomerCutoff(details)

  const paymentStatus =
    details.paymentStatus === 'paid'
      ? 'refund_pending'
      : details.paymentStatus === 'pending'
        ? 'failed'
        : details.paymentStatus

  await db.transaction(async (tx) => {
    await tx
      .update(appointmentReservations)
      .set({ active: false, releasedAt: new Date() })
      .where(
        and(
          eq(appointmentReservations.bookingId, bookingId),
          eq(appointmentReservations.active, true),
        ),
      )
      .run()
    await tx
      .update(bookings)
      .set({
        status: 'cancelled',
        paymentStatus,
        cancelledAt: new Date(),
        cancelledBy: 'customer',
        updatedAt: new Date(),
      })
      .where(eq(bookings.id, bookingId))
      .run()
    await tx
      .insert(auditLogs)
      .values({
        actorUserId: actor.id,
        action: 'booking.cancelled',
        entityType: 'booking',
        entityId: bookingId,
        metadata: JSON.stringify({ by: 'customer' }),
      })
      .run()
  })

  void sendMail({
    to: actor.email,
    ...bookingCancelledEmail({ name: actor.name, reference: details.reference, byAdmin: false }),
  })

  return await getBookingForActor(db, actor, bookingId)
}

async function releaseReservations(tx: DatabaseClient, bookingId: string) {
  await tx
    .update(appointmentReservations)
    .set({ active: false, releasedAt: new Date() })
    .where(
      and(
        eq(appointmentReservations.bookingId, bookingId),
        eq(appointmentReservations.active, true),
      ),
    )
    .run()
}

export async function adminUpdateBooking(
  db: DatabaseClient,
  actorUserId: string,
  bookingId: string,
  action: 'confirm' | 'cancel' | 'complete' | 'mark_paid' | 'mark_refunded',
  adminNote?: string,
): Promise<BookingDetails> {
  const details = await await getBookingDetails(db, bookingId)
  if (!details) throw errors.notFound('Prenotazione non trovata.')

  if (action === 'confirm') {
    if (details.status !== 'pending') throw errors.conflict('La prenotazione non è in attesa.')
    if (details.paymentDueCents > 0 && details.paymentStatus !== 'paid') {
      throw errors.conflict(
        'Il pagamento non è completato: segna il pagamento come ricevuto prima di confermare.',
      )
    }
  }
  if (action === 'complete' && details.status !== 'confirmed') {
    throw errors.conflict('Solo una prenotazione confermata può essere completata.')
  }
  if (action === 'cancel' && ['cancelled', 'completed'].includes(details.status)) {
    throw errors.conflict('Questa prenotazione non può essere annullata.')
  }
  if (action === 'mark_refunded' && details.paymentStatus !== 'paid') {
    throw errors.conflict('Il pagamento non risulta incassato.')
  }

  await db.transaction(async (tx) => {
    const now = new Date()
    if (action === 'confirm') {
      await tx
        .update(bookings)
        .set({
          status: 'confirmed',
          confirmedAt: now,
          updatedAt: now,
          adminNote: adminNote ?? details.adminNote,
        })
        .where(eq(bookings.id, bookingId))
        .run()
    } else if (action === 'complete') {
      await tx
        .update(bookings)
        .set({
          status: 'completed',
          completedAt: now,
          updatedAt: now,
          adminNote: adminNote ?? details.adminNote,
        })
        .where(eq(bookings.id, bookingId))
        .run()
    } else if (action === 'cancel') {
      await await releaseReservations(tx as unknown as DatabaseClient, bookingId)
      const paymentStatus =
        details.paymentStatus === 'paid' ? 'refund_pending' : details.paymentStatus
      await tx
        .update(bookings)
        .set({
          status: 'cancelled',
          paymentStatus,
          cancelledAt: now,
          cancelledBy: 'admin',
          adminNote: adminNote ?? details.adminNote,
          updatedAt: now,
        })
        .where(eq(bookings.id, bookingId))
        .run()
    } else if (action === 'mark_paid') {
      await tx
        .update(bookings)
        .set({
          paymentStatus: 'paid',
          paidCents: details.paymentDueCents,
          status: details.status === 'pending' ? 'confirmed' : details.status,
          confirmedAt: details.confirmedAt ?? now,
          adminNote: adminNote ?? details.adminNote,
          updatedAt: now,
        })
        .where(eq(bookings.id, bookingId))
        .run()
    } else if (action === 'mark_refunded') {
      await tx
        .update(bookings)
        .set({
          paymentStatus: 'refunded',
          adminNote: adminNote ?? details.adminNote,
          updatedAt: now,
        })
        .where(eq(bookings.id, bookingId))
        .run()
    }

    await tx
      .insert(auditLogs)
      .values({
        actorUserId,
        action: `booking.admin_${action}`,
        entityType: 'booking',
        entityId: bookingId,
        metadata: JSON.stringify({ adminNote }),
      })
      .run()
  })

  if (action === 'confirm' && details.customer) {
    void sendMail({
      to: details.customer.email,
      ...bookingConfirmedEmail({
        name: details.customer.name,
        reference: details.reference,
        scheduled: details.items.find((item) => item.scheduledStart)?.scheduledStart
          ? formatDateTime(details.items.find((item) => item.scheduledStart)!.scheduledStart!)
          : null,
        totalCents: details.totalCents,
        paymentStatus: 'Pagamento registrato',
      }),
    })
  }
  if (action === 'cancel' && details.customer) {
    void sendMail({
      to: details.customer.email,
      ...bookingCancelledEmail({
        name: details.customer.name,
        reference: details.reference,
        byAdmin: true,
      }),
    })
  }

  const updated = await await getBookingDetails(db, bookingId)
  if (!updated) throw errors.notFound('Prenotazione non trovata.')
  return updated
}

export async function listAdminBookings(
  db: DatabaseClient,
  options: { status?: Booking['status']; query?: string; limit?: number; offset?: number } = {},
): Promise<{ rows: AdminBookingRow[]; total: number }> {
  const conditions = []
  if (options.status) conditions.push(eq(bookings.status, options.status))
  if (options.query) {
    const term = `%${options.query.trim()}%`
    conditions.push(
      or(
        like(bookings.reference, term),
        like(users.name, term),
        like(users.email, term),
        like(companies.name, term),
      )!,
    )
  }
  const where = conditions.length ? and(...conditions) : undefined

  const rows = await db
    .select({
      booking: bookings,
      customerName: users.name,
      customerEmail: users.email,
      companyName: companies.name,
    })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .leftJoin(companies, eq(bookings.companyId, companies.id))
    .where(where)
    .orderBy(desc(bookings.createdAt))
    .limit(options.limit ?? 50)
    .offset(options.offset ?? 0)
    .all()

  const itemCounts = rows.length
    ? await db
        .select({ bookingId: bookingItems.bookingId, total: count() })
        .from(bookingItems)
        .where(
          inArray(
            bookingItems.bookingId,
            rows.map((row) => row.booking.id),
          ),
        )
        .groupBy(bookingItems.bookingId)
        .all()
    : []
  const countByBooking = new Map(itemCounts.map((row) => [row.bookingId, row.total]))

  const totalRow = await db
    .select({ total: count() })
    .from(bookings)
    .innerJoin(users, eq(bookings.userId, users.id))
    .leftJoin(companies, eq(bookings.companyId, companies.id))
    .where(where)
    .get()
  const total = totalRow?.total ?? 0

  return {
    rows: rows.map((row) => ({
      ...row.booking,
      customerName: row.customerName,
      customerEmail: row.customerEmail,
      companyName: row.companyName,
      itemCount: countByBooking.get(row.booking.id) ?? 0,
    })),
    total: total ?? 0,
  }
}

export async function getAdminStats(db: DatabaseClient) {
  const pendingBookingsRow = await db
    .select({ total: count() })
    .from(bookings)
    .where(eq(bookings.status, 'pending'))
    .get()
  const pendingBookings = pendingBookingsRow?.total ?? 0
  const pendingCompaniesRow = await db
    .select({ total: count() })
    .from(companies)
    .where(eq(companies.status, 'pending'))
    .get()
  const pendingCompanies = pendingCompaniesRow?.total ?? 0
  const upcomingSlotsRow = await db
    .select({ total: count() })
    .from(availabilitySlots)
    .where(
      and(
        eq(availabilitySlots.status, 'open'),
        gte(availabilitySlots.startsAt, new Date()),
        lte(availabilitySlots.startsAt, new Date(Date.now() + 30 * 86_400_000)),
      ),
    )
    .get()
  const upcomingSlots = upcomingSlotsRow?.total ?? 0
  const revenueRow = await db
    .select({ total: sql<number>`coalesce(sum(${bookings.paidCents}), 0)` })
    .from(bookings)
    .where(eq(bookings.paymentStatus, 'paid'))
    .get()
  const revenue = revenueRow?.total ?? 0
  return { pendingBookings, pendingCompanies, upcomingSlots, revenueCents: Number(revenue) }
}

export async function confirmBookingAfterPayment(
  db: DatabaseClient,
  bookingId: string,
  paidCents: number,
): Promise<void> {
  const booking = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1).get()
  if (!booking) throw errors.notFound('Prenotazione non trovata.')
  if (booking.paymentStatus === 'paid') return
  await db
    .update(bookings)
    .set({
      paymentStatus: 'paid',
      paidCents,
      status: booking.status === 'pending' ? 'confirmed' : booking.status,
      confirmedAt: booking.confirmedAt ?? new Date(),
      updatedAt: new Date(),
    })
    .where(eq(bookings.id, bookingId))
    .run()
}

export async function markBookingPaymentFailed(
  db: DatabaseClient,
  bookingId: string,
): Promise<void> {
  const booking = await db.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1).get()
  if (!booking || booking.paymentStatus === 'paid') return
  await db
    .update(bookings)
    .set({ paymentStatus: 'failed', updatedAt: new Date() })
    .where(eq(bookings.id, bookingId))
    .run()
}
