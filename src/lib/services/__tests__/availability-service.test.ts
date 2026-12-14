import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest'
import { getDb, getDbBundle, runMigrations } from '../../db/client'
import { listOpenSlots, createSlots, deleteSlot } from '../availability-service'
import {
  availabilitySlots,
  bookings,
  appointmentReservations,
  bookingItems,
  users,
} from '../../db/schema'
import { eq } from 'drizzle-orm'

let db: ReturnType<typeof getDb>

beforeAll(async () => {
  const bundle = getDbBundle()
  db = bundle.db
  await runMigrations(bundle, './drizzle')
})

describe('availability service', () => {
  let testUserId: string

  beforeEach(async () => {
    vi.clearAllMocks()
    await db.delete(availabilitySlots).run()
    await db.delete(bookings).run()
    await db.delete(appointmentReservations).run()
    await db.delete(users).run()

    const userResult = await db
      .insert(users)
      .values({
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        passwordHash: 'hash',
        role: 'customer',
        emailVerifiedAt: new Date(),
      })
      .returning({ id: users.id })
      .get()
    testUserId = userResult.id
  })

  it('should return available slots for a service', async () => {
    const tomorrow = new Date(Date.now() + 3 * 86400000)
    const nextWeek = new Date(Date.now() + 10 * 86400000)
    const from = new Date(Date.now() - 86400000)
    const to = new Date(Date.now() + 20 * 86400000)

    await createSlots(db, testUserId, {
      date: tomorrow.toISOString().substring(0, 10),
      startTime: '10:00',
      endTime: '10:30',
      note: 'chat-conoscitiva',
      repeatWeeks: 1,
    })

    await createSlots(db, testUserId, {
      date: nextWeek.toISOString().substring(0, 10),
      startTime: '10:00',
      endTime: '10:30',
      note: 'chat-conoscitiva',
      repeatWeeks: 1,
    })

    const slots = await listOpenSlots(db, { from, to, minDurationMinutes: 30 })
    expect(slots.length).toBe(2)
  })

  it('should not return inactive slots', async () => {
    const tomorrow = new Date(Date.now() + 3 * 86400000)
    const from = new Date(tomorrow)
    from.setHours(0, 0, 0, 0)
    const to = new Date(tomorrow)
    to.setHours(23, 59, 59, 999)

    await createSlots(db, testUserId, {
      date: tomorrow.toISOString().substring(0, 10),
      startTime: '10:00',
      endTime: '10:30',
      note: 'chat-conoscitiva',
      repeatWeeks: 1,
    })

    const [slot] = await db.select().from(availabilitySlots).limit(1).all()

    await db
      .update(availabilitySlots)
      .set({ status: 'blocked' })
      .where(eq(availabilitySlots.id, slot!.id))
      .run()

    const slots = await listOpenSlots(db, { from, to, minDurationMinutes: 30 })
    expect(slots.length).toBe(0)
  })

  it('should not return fully booked slots', async () => {
    const tomorrow = new Date(Date.now() + 3 * 86400000)
    const from = new Date(tomorrow)
    from.setHours(0, 0, 0, 0)
    const to = new Date(tomorrow)
    to.setHours(23, 59, 59, 999)

    await createSlots(db, testUserId, {
      date: tomorrow.toISOString().substring(0, 10),
      startTime: '10:00',
      endTime: '10:30',
      note: 'chat-conoscitiva',
      repeatWeeks: 1,
    })

    const [slot] = await db.select().from(availabilitySlots).limit(1).all()

    const bookingId = crypto.randomUUID()
    await db
      .insert(bookings)
      .values({
        id: bookingId,
        reference: 'TEST-001',
        userId: testUserId,
        status: 'confirmed',
        paymentStatus: 'not_required',
        totalCents: 0,
        paymentDueCents: 0,
        paidCents: 0,
        currency: 'EUR',
      })
      .run()

    const bookingItemId = crypto.randomUUID()
    await db
      .insert(bookingItems)
      .values({
        id: bookingItemId,
        bookingId: bookingId,
        serviceSlug: 'chat-conoscitiva',
        serviceName: 'Chat conoscitiva',
        kind: 'appointment',
        quantity: 1,
        unitPriceCents: 0,
        totalCents: 0,
        vatRate: 22,
        requiresPayment: false,
        slotId: slot!.id,
      })
      .run()

    await db
      .insert(appointmentReservations)
      .values({
        slotId: slot!.id,
        bookingId: bookingId,
        bookingItemId: bookingItemId,
      })
      .run()

    const slots = await listOpenSlots(db, { from, to, minDurationMinutes: 30 })
    expect(slots.length).toBe(0)
  })

  it('should create slot with valid data', async () => {
    const tomorrow = new Date(Date.now() + 3 * 86400000)

    const result = await createSlots(db, testUserId, {
      date: tomorrow.toISOString().substring(0, 10),
      startTime: '10:00',
      endTime: '10:30',
      note: 'chat-conoscitiva',
      repeatWeeks: 1,
    })

    expect(result.created).toBe(1)
  })

  it('should delete slot', async () => {
    const tomorrow = new Date(Date.now() + 3 * 86400000)

    await createSlots(db, testUserId, {
      date: tomorrow.toISOString().substring(0, 10),
      startTime: '10:00',
      endTime: '10:30',
      note: 'chat-conoscitiva',
      repeatWeeks: 1,
    })

    const [slot] = await db
      .select()
      .from(availabilitySlots)
      .where(eq(availabilitySlots.note, 'chat-conoscitiva'))
      .limit(1)
      .all()

    await deleteSlot(db, testUserId, slot!.id)

    const slots = await db
      .select()
      .from(availabilitySlots)
      .where(eq(availabilitySlots.id, slot!.id))
      .all()
    expect(slots.length).toBe(0)
  })
})
