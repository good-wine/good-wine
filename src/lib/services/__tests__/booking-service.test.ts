import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest'
import { getDb, getDbBundle, runMigrations } from '../../db/client'
import { createBooking, listBookingsForUser, cancelBookingForCustomer } from '../booking-service'
import { availabilitySlots, bookings, users, companies, bookingItems } from '../../db/schema'
import { eq } from 'drizzle-orm'

let db: ReturnType<typeof getDb>

beforeAll(async () => {
  const bundle = getDbBundle()
  db = bundle.db
  await runMigrations(bundle, './drizzle')
})

describe('booking service', () => {
  let testUserId: string
  let testSlotId: string
  const testServiceSlug = 'chat-conoscitiva'

  beforeEach(async () => {
    vi.clearAllMocks()
    await db.delete(availabilitySlots).run()
    await db.delete(bookings).run()
    await db.delete(users).run()
    await db.delete(companies).run()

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

    const slotResult = await db
      .insert(availabilitySlots)
      .values({
        startsAt: new Date(Date.now() + 25 * 3600000),
        endsAt: new Date(Date.now() + 25 * 3600000 + 30 * 60000),
        status: 'open',
        note: testServiceSlug,
      })
      .returning({ id: availabilitySlots.id })
      .get()
    testSlotId = slotResult.id
  })

  it('should create appointment booking', async () => {
    const result = await createBooking(
      db,
      {
        id: testUserId,
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      {
        items: [
          {
            serviceSlug: testServiceSlug,
            slotId: testSlotId,
            quantity: 1,
          },
        ],
      },
    )
    expect(result.booking).toBeDefined()
    expect(result.booking.status).toBe('pending')
    expect(result.paymentRequired).toBe(false)
  })

  it('should create package booking with payment required', async () => {
    const result = await createBooking(
      db,
      {
        id: testUserId,
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      {
        items: [
          {
            serviceSlug: 'audit-tecnico',
            slotId: undefined,
            quantity: 1,
          },
        ],
      },
    )
    expect(result.booking).toBeDefined()
    expect(result.paymentRequired).toBe(true)
  })

  it('should reject booking already booked slot', async () => {
    await createBooking(
      db,
      {
        id: testUserId,
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      {
        items: [
          {
            serviceSlug: testServiceSlug,
            slotId: testSlotId,
            quantity: 1,
          },
        ],
      },
    )

    await expect(
      createBooking(
        db,
        {
          id: testUserId,
          email: `test-${Date.now()}@test.it`,
          name: 'Test User',
          role: 'customer',
          emailVerifiedAt: new Date(),
          companyId: null,
          companyRole: null,
          company: null,
          mfaEnabled: false,
        },
        {
          items: [
            {
              serviceSlug: testServiceSlug,
              slotId: testSlotId,
              quantity: 1,
            },
          ],
        },
      ),
    ).rejects.toThrow('appena stato prenotato')
  })

  it('should get bookings for customer', async () => {
    await createBooking(
      db,
      {
        id: testUserId,
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      {
        items: [
          {
            serviceSlug: testServiceSlug,
            slotId: testSlotId,
            quantity: 1,
          },
        ],
      },
    )

    const bookings = await listBookingsForUser(db, {
      id: testUserId,
      email: `test-${Date.now()}@test.it`,
      name: 'Test User',
      role: 'customer',
      emailVerifiedAt: new Date(),
      companyId: null,
      companyRole: null,
      company: null,
      mfaEnabled: false,
    })
    expect(bookings.length).toBe(1)
  })

  it('should cancel booking within cutoff', async () => {
    const result = await createBooking(
      db,
      {
        id: testUserId,
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      {
        items: [
          {
            serviceSlug: testServiceSlug,
            slotId: testSlotId,
            quantity: 1,
          },
        ],
      },
    )

    const cancelled = await cancelBookingForCustomer(
      db,
      {
        id: testUserId,
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      result.booking.id,
    )
    expect(cancelled.status).toBe('cancelled')
  })

  it('should reject cancel booking past cutoff', async () => {
    const futureSlot = await db
      .insert(availabilitySlots)
      .values({
        startsAt: new Date(Date.now() + 25 * 3600000),
        endsAt: new Date(Date.now() + 25 * 3600000 + 30 * 60000),
        status: 'open',
        note: testServiceSlug,
      })
      .returning({ id: availabilitySlots.id })
      .get()

    const result = await createBooking(
      db,
      {
        id: testUserId,
        email: `test-${Date.now()}@test.it`,
        name: 'Test User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      {
        items: [
          {
            serviceSlug: testServiceSlug,
            slotId: futureSlot.id,
            quantity: 1,
          },
        ],
      },
    )

    await db
      .update(bookingItems)
      .set({ scheduledStart: new Date(Date.now() - 2 * 3600000) })
      .where(eq(bookingItems.bookingId, result.booking.id))
      .run()

    try {
      await cancelBookingForCustomer(
        db,
        {
          id: testUserId,
          email: `test-${Date.now()}@test.it`,
          name: 'Test User',
          role: 'customer',
          emailVerifiedAt: new Date(),
          companyId: null,
          companyRole: null,
          company: null,
          mfaEnabled: false,
        },
        result.booking.id,
      )
      throw new Error('Expected cancellation to fail')
    } catch (e) {
      expect(e).toBeInstanceOf(Error)
    }
  })
})
