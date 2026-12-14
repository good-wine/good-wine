import { createHmac } from 'node:crypto'
import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest'
import { getDb, getDbBundle, runMigrations } from '../../db/client'
import { createPaymentSession, completeMockPayment, handleNexiWebhook } from '../payment-service'
import { createBooking } from '../booking-service'
import { payments, bookings, availabilitySlots, users } from '../../db/schema'
import * as environment from '../../env'
import { eq } from 'drizzle-orm'

let db: ReturnType<typeof getDb>

beforeAll(async () => {
  const bundle = getDbBundle()
  db = bundle.db
  await runMigrations(bundle, './drizzle')
})

describe('payment service', () => {
  let testUserId: string
  let testBookingId: string

  beforeEach(async () => {
    vi.clearAllMocks()
    await db.delete(payments).run()
    await db.delete(bookings).run()
    await db.delete(availabilitySlots).run()
    await db.delete(users).run()

    const userResult = await db
      .insert(users)
      .values({
        email: `payment-${Date.now()}@test.it`,
        name: 'Payment User',
        passwordHash: 'hash',
        role: 'customer',
        emailVerifiedAt: new Date(),
      })
      .returning({ id: users.id })
      .get()
    testUserId = userResult.id

    const bookingResult = await createBooking(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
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
    testBookingId = bookingResult.booking.id
  })

  it('should create mock payment session', async () => {
    const payment = await createPaymentSession(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      testBookingId,
    )
    expect(payment.redirectUrl).toContain('/pagamento/mock')
    expect(payment.redirectUrl).toContain('payId=')
  })

  it('should complete mock payment successfully', async () => {
    const payment = await createPaymentSession(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      testBookingId,
    )
    const payId = new URL(`http://localhost${payment.redirectUrl}`).searchParams.get('payId')!

    const bookingId = await completeMockPayment(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      payId,
      true,
    )
    expect(bookingId).toBe(testBookingId)

    const booking = await db.select().from(bookings).where(eq(bookings.id, testBookingId)).get()
    expect(booking?.status).toBe('confirmed')
  })

  it('should cancel booking on failed mock payment', async () => {
    const payment = await createPaymentSession(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      testBookingId,
    )
    const payId = new URL(`http://localhost${payment.redirectUrl}`).searchParams.get('payId')!

    await completeMockPayment(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      payId,
      false,
    )

    const booking = await db.select().from(bookings).where(eq(bookings.id, testBookingId)).get()
    expect(booking?.paymentStatus).toBe('failed')
  })

  it('should reject unauthorized payment completion', async () => {
    const otherUserResult = await db
      .insert(users)
      .values({
        email: `other-${Date.now()}@test.it`,
        name: 'Other User',
        passwordHash: 'hash',
        role: 'customer',
        emailVerifiedAt: new Date(),
      })
      .returning({ id: users.id })
      .get()

    const payment = await createPaymentSession(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      testBookingId,
    )
    const payId = new URL(`http://localhost${payment.redirectUrl}`).searchParams.get('payId')!

    await expect(
      completeMockPayment(
        db,
        {
          id: otherUserResult.id,
          email: `other-${otherUserResult.id}@test.it`,
          name: 'Other User',
          role: 'customer',
          emailVerifiedAt: new Date(),
          companyId: null,
          companyRole: null,
          company: null,
          mfaEnabled: false,
        },
        payId,
        true,
      ),
    ).rejects.toThrow('Prenotazione non trovata')
  })

  it('should reject mock payment completion in production', async () => {
    const payment = await createPaymentSession(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      testBookingId,
    )
    const payId = new URL(`http://localhost${payment.redirectUrl}`).searchParams.get('payId')!
    const config = environment.env()
    const envSpy = vi
      .spyOn(environment, 'env')
      .mockReturnValue({ ...config, NODE_ENV: 'production' })

    try {
      await expect(
        completeMockPayment(
          db,
          {
            id: testUserId,
            email: `payment-${testUserId}@test.it`,
            name: 'Payment User',
            role: 'customer',
            emailVerifiedAt: new Date(),
            companyId: null,
            companyRole: null,
            company: null,
            mfaEnabled: false,
          },
          payId,
          true,
        ),
      ).rejects.toThrow('solo fuori dalla produzione')
    } finally {
      envSpy.mockRestore()
    }
  })

  it('should reject a signed successful webhook without the exact amount', async () => {
    const payment = await createPaymentSession(
      db,
      {
        id: testUserId,
        email: `payment-${testUserId}@test.it`,
        name: 'Payment User',
        role: 'customer',
        emailVerifiedAt: new Date(),
        companyId: null,
        companyRole: null,
        company: null,
        mfaEnabled: false,
      },
      testBookingId,
    )
    const payId = new URL(`http://localhost${payment.redirectUrl}`).searchParams.get('payId')!
    const rawBody = JSON.stringify({ payId, transId: payment.payment.transId, status: 'EXECUTED' })
    const timestamp = Math.floor(Date.now() / 1000).toString()
    const secret = 'test-webhook-secret'
    const signature = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')
    const config = environment.env()
    const envSpy = vi
      .spyOn(environment, 'env')
      .mockReturnValue({ ...config, NEXI_WEBHOOK_SECRET: secret })

    try {
      await expect(
        handleNexiWebhook(
          db,
          rawBody,
          new Headers({
            'x-paygate-signature-version': 'v1',
            'x-paygate-timestamp': timestamp,
            'x-paygate-signature': `v1=${signature}`,
          }),
        ),
      ).rejects.toThrow('Importo del webhook non coerente')

      const storedPayment = await db
        .select()
        .from(payments)
        .where(eq(payments.id, payment.payment.id))
        .get()
      expect(storedPayment?.status).toBe('pending')
    } finally {
      envSpy.mockRestore()
    }
  })
})
