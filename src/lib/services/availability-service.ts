import { and, asc, count, eq, gte, isNull, lt, lte, sql } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import {
  appointmentReservations,
  auditLogs,
  availabilitySlots,
  bookingItems,
  bookings,
  users,
} from '../db/schema'
import { AppError, errors } from '../errors'
import { addMinutes, zonedDateTimeToUtc } from '../dates'
import { env } from '../env'
import type { SlotCreateInput } from '../validation'

export type AvailableSlot = {
  id: string
  startsAt: Date
  endsAt: Date
  note: string | null
}

export async function listOpenSlots(
  db: DatabaseClient,
  options: { from?: Date; to?: Date; minDurationMinutes?: number } = {},
): Promise<AvailableSlot[]> {
  const from = options.from ?? new Date()
  const to = options.to ?? addMinutes(from, 90 * 24 * 60)
  const rows = await db
    .select({
      id: availabilitySlots.id,
      startsAt: availabilitySlots.startsAt,
      endsAt: availabilitySlots.endsAt,
      note: availabilitySlots.note,
    })
    .from(availabilitySlots)
    .leftJoin(
      appointmentReservations,
      and(
        eq(appointmentReservations.slotId, availabilitySlots.id),
        eq(appointmentReservations.active, true),
      ),
    )
    .where(
      and(
        eq(availabilitySlots.status, 'open'),
        gte(availabilitySlots.startsAt, from),
        lte(availabilitySlots.startsAt, to),
        isNull(appointmentReservations.id),
      ),
    )
    .orderBy(asc(availabilitySlots.startsAt))
    .all()

  if (!options.minDurationMinutes) return rows
  return rows.filter(
    (slot) =>
      slot.endsAt.getTime() - slot.startsAt.getTime() >= options.minDurationMinutes! * 60_000,
  )
}

export async function getSlot(db: DatabaseClient, slotId: string) {
  return await db
    .select()
    .from(availabilitySlots)
    .where(eq(availabilitySlots.id, slotId))
    .limit(1)
    .get()
}

export async function isSlotAvailable(
  db: DatabaseClient,
  slotId: string,
  durationMinutes: number,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const slot = await getSlot(db, slotId)
  if (!slot) return { ok: false, reason: 'Lo slot selezionato non esiste più.' }
  if (slot.status !== 'open') return { ok: false, reason: 'Lo slot non è più disponibile.' }
  if (slot.startsAt.getTime() <= Date.now()) {
    return { ok: false, reason: 'Lo slot è nel passato.' }
  }
  if (slot.endsAt.getTime() - slot.startsAt.getTime() < durationMinutes * 60_000) {
    return { ok: false, reason: 'Lo slot è troppo breve per il servizio scelto.' }
  }
  const reservation = await db
    .select({ id: appointmentReservations.id })
    .from(appointmentReservations)
    .where(
      and(eq(appointmentReservations.slotId, slotId), eq(appointmentReservations.active, true)),
    )
    .limit(1)
    .get()
  if (reservation) return { ok: false, reason: 'Lo slot è già stato prenotato.' }
  return { ok: true }
}

export async function listSlotsForAdmin(
  db: DatabaseClient,
  options: { from?: Date; to?: Date; includePast?: boolean } = {},
) {
  const from = options.from ?? new Date(Date.now() - 7 * 86_400_000)
  const to = options.to ?? new Date(Date.now() + 120 * 86_400_000)
  return await db
    .select({
      id: availabilitySlots.id,
      startsAt: availabilitySlots.startsAt,
      endsAt: availabilitySlots.endsAt,
      status: availabilitySlots.status,
      note: availabilitySlots.note,
      bookingId: bookings.id,
      bookingReference: bookings.reference,
      bookingStatus: bookings.status,
      customerName: users.name,
      customerEmail: users.email,
    })
    .from(availabilitySlots)
    .leftJoin(
      appointmentReservations,
      and(
        eq(appointmentReservations.slotId, availabilitySlots.id),
        eq(appointmentReservations.active, true),
      ),
    )
    .leftJoin(bookings, eq(appointmentReservations.bookingId, bookings.id))
    .leftJoin(users, eq(bookings.userId, users.id))
    .where(and(gte(availabilitySlots.startsAt, from), lte(availabilitySlots.startsAt, to)))
    .orderBy(asc(availabilitySlots.startsAt))
    .all()
}

export async function createSlots(
  db: DatabaseClient,
  actorUserId: string,
  input: SlotCreateInput,
): Promise<{ created: number; skipped: string[] }> {
  let firstStart: Date
  let firstEnd: Date
  try {
    firstStart = zonedDateTimeToUtc(
      input.date,
      input.startTime,
      env().NODE_ENV === 'test' ? 'Europe/Rome' : undefined,
    )
    firstEnd = zonedDateTimeToUtc(
      input.date,
      input.endTime,
      env().NODE_ENV === 'test' ? 'Europe/Rome' : undefined,
    )
  } catch {
    throw new AppError(
      'INVALID_TIME',
      'L’orario indicato non esiste nel fuso Europe/Rome (possibile cambio ora legale). Scegli un altro orario.',
      422,
    )
  }

  const durationMinutes = Math.round((firstEnd.getTime() - firstStart.getTime()) / 60_000)
  if (durationMinutes < 15) {
    throw errors.invalid('Lo slot deve durare almeno 15 minuti.', {
      endTime: ['Lo slot deve durare almeno 15 minuti.'],
    })
  }
  if (durationMinutes > 12 * 60) {
    throw errors.invalid('Lo slot non può superare 12 ore.', {
      endTime: ['Lo slot non può superare 12 ore.'],
    })
  }

  const skipped: string[] = []
  let created = 0

  await db.transaction(async (tx) => {
    for (let week = 0; week < input.repeatWeeks; week += 1) {
      const start = addMinutes(firstStart, week * 7 * 24 * 60)
      const end = addMinutes(firstEnd, week * 7 * 24 * 60)
      if (start.getTime() <= Date.now()) {
        skipped.push(`${input.date} (nel passato)`)
        continue
      }
      const overlap = await tx
        .select({ id: availabilitySlots.id })
        .from(availabilitySlots)
        .where(
          and(
            lt(availabilitySlots.startsAt, end),
            sql`${availabilitySlots.endsAt} > ${start.getTime()}`,
          ),
        )
        .limit(1)
        .get()
      if (overlap) {
        skipped.push(start.toISOString().slice(0, 10))
        continue
      }
      await tx
        .insert(availabilitySlots)
        .values({ startsAt: start, endsAt: end, status: 'open', note: input.note ?? null })
        .run()
      created += 1
    }

    if (created > 0) {
      await tx
        .insert(auditLogs)
        .values({
          actorUserId,
          action: 'availability.created',
          entityType: 'availability',
          metadata: JSON.stringify({ created, skipped, input }),
        })
        .run()
    }
  })

  return { created, skipped }
}

export async function updateSlot(
  db: DatabaseClient,
  actorUserId: string,
  slotId: string,
  input: { status?: 'open' | 'blocked'; note?: string },
): Promise<void> {
  const slot = await getSlot(db, slotId)
  if (!slot) throw errors.notFound('Slot non trovato.')
  if (input.status === 'blocked') {
    const reservation = await db
      .select({ id: appointmentReservations.id })
      .from(appointmentReservations)
      .where(
        and(eq(appointmentReservations.slotId, slotId), eq(appointmentReservations.active, true)),
      )
      .limit(1)
      .get()
    if (reservation) {
      throw errors.conflict('Lo slot è prenotato: annulla prima la prenotazione.')
    }
  }
  await db
    .update(availabilitySlots)
    .set({
      ...(input.status ? { status: input.status } : {}),
      ...(input.note !== undefined ? { note: input.note || null } : {}),
      updatedAt: new Date(),
    })
    .where(eq(availabilitySlots.id, slotId))
    .run()
  await db
    .insert(auditLogs)
    .values({
      actorUserId,
      action: 'availability.updated',
      entityType: 'availability',
      entityId: slotId,
      metadata: JSON.stringify(input),
    })
    .run()
}

export async function deleteSlot(
  db: DatabaseClient,
  actorUserId: string,
  slotId: string,
): Promise<void> {
  const slot = await getSlot(db, slotId)
  if (!slot) throw errors.notFound('Slot non trovato.')
  const reservation = await db
    .select({ id: appointmentReservations.id })
    .from(appointmentReservations)
    .where(
      and(eq(appointmentReservations.slotId, slotId), eq(appointmentReservations.active, true)),
    )
    .limit(1)
    .get()
  if (reservation) {
    throw errors.conflict('Lo slot è prenotato e non può essere eliminato. Puoi bloccarlo.')
  }
  const used = await db
    .select({ total: count() })
    .from(bookingItems)
    .where(eq(bookingItems.slotId, slotId))
    .get()
  if ((used?.total ?? 0) > 0) {
    throw errors.conflict(
      'Lo slot è collegato a una prenotazione (anche annullata) e va conservato per lo storico. Puoi bloccarlo.',
    )
  }
  await db.transaction(async (tx) => {
    await tx.delete(availabilitySlots).where(eq(availabilitySlots.id, slotId)).run()
    await tx
      .insert(auditLogs)
      .values({
        actorUserId,
        action: 'availability.deleted',
        entityType: 'availability',
        entityId: slotId,
      })
      .run()
  })
}
