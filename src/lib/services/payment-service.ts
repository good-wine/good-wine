import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { and, desc, eq, inArray } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import { auditLogs, paymentEvents, payments } from '../db/schema'
import type { Payment } from '../db/schema'
import { AppError, errors } from '../errors'
import { appUrl, env } from '../env'
import { formatDateTime } from '../format'
import type { SessionUser } from '../auth/session'
import {
  getBookingDetails,
  getBookingForActor,
  confirmBookingAfterPayment,
  markBookingPaymentFailed,
  type BookingDetails,
} from './booking-service'
import { sendMail } from '../mail'
import { bookingConfirmedEmail } from '../email-templates'
import {
  createNexiSession,
  getNexiPaymentDetails,
  isSuccessfulNexiStatus,
  verifyNexiWebhook,
} from '../payments/nexi'

export type PaymentWithBooking = Payment & { booking: BookingDetails }

function transId(): string {
  return `GB${Date.now().toString(36)}${randomBytes(3).toString('hex')}`.toUpperCase().slice(0, 27)
}

async function uniqueTransId(db: DatabaseClient): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = transId()
    const existing = await db
      .select({ id: payments.id })
      .from(payments)
      .where(eq(payments.transId, candidate))
      .limit(1)
      .get()
    if (!existing) return candidate
  }
  throw new AppError('PAYMENT_ERROR', 'Impossibile generare un identificativo di pagamento.', 500)
}

export async function getPaymentsForBooking(
  db: DatabaseClient,
  bookingId: string,
): Promise<Payment[]> {
  return await db
    .select()
    .from(payments)
    .where(eq(payments.bookingId, bookingId))
    .orderBy(desc(payments.createdAt))
    .all()
}

export async function getPaymentForActor(
  db: DatabaseClient,
  actor: SessionUser,
  payId: string,
): Promise<PaymentWithBooking> {
  const payment = await db.select().from(payments).where(eq(payments.payId, payId)).limit(1).get()
  if (!payment) throw errors.notFound('Pagamento non trovato.')
  const booking = await getBookingForActor(db, actor, payment.bookingId)
  return { ...payment, booking }
}

export async function createPaymentSession(
  db: DatabaseClient,
  actor: SessionUser,
  bookingId: string,
): Promise<{ payment: Payment; redirectUrl: string }> {
  const booking = await getBookingForActor(db, actor, bookingId)
  if (booking.paymentDueCents <= 0) {
    throw errors.conflict('Questa prenotazione non richiede un pagamento online.')
  }
  if (['cancelled', 'completed'].includes(booking.status)) {
    throw errors.conflict('La prenotazione non è più pagabile.')
  }
  if (booking.paymentStatus === 'paid') {
    throw errors.conflict('La prenotazione risulta già pagata.')
  }

  const reusable = await db
    .select()
    .from(payments)
    .where(and(eq(payments.bookingId, bookingId), inArray(payments.status, ['created', 'pending'])))
    .orderBy(desc(payments.createdAt))
    .limit(1)
    .get()
  if (
    reusable?.hostedUrl &&
    reusable.createdAt.getTime() > Date.now() - 30 * 60_000 &&
    env().NEXI_MODE === 'mock'
  ) {
    return { payment: reusable, redirectUrl: reusable.hostedUrl }
  }

  const id = randomUUID()
  const idempotencyKey = randomUUID()
  const paymentTransId = await uniqueTransId(db)
  await db
    .update(payments)
    .set({ status: 'failed', updatedAt: new Date() })
    .where(and(eq(payments.bookingId, bookingId), inArray(payments.status, ['created', 'pending'])))
    .run()
  await db
    .insert(payments)
    .values({
      id,
      bookingId,
      transId: paymentTransId,
      amountCents: booking.paymentDueCents,
      currency: booking.currency,
      status: 'created',
      idempotencyKey,
    })
    .run()

  try {
    const result = await createNexiSession({
      transId: paymentTransId,
      amountCents: booking.paymentDueCents,
      description: `Prenotazione ${booking.reference} — Giuliano Buonvino`,
      merchantReference: booking.reference,
      customer: {
        email: actor.email,
        firstName: actor.name.split(' ')[0] || actor.name,
        lastName: actor.name.split(' ').slice(1).join(' ') || actor.name,
        customerType: actor.company?.status === 'approved' ? 'BUSINESS' : 'INDIVIDUAL',
        ...(actor.company?.status === 'approved'
          ? { companyName: actor.company.name, companyVatId: actor.company.vatNumber }
          : {}),
      },
      items: booking.items
        .filter((item) => item.requiresPayment)
        .map((item) => ({
          name: item.serviceName,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          totalCents: item.totalCents,
        })),
      returnUrl: appUrl(`/pagamento/ritorno?booking=${booking.id}`),
      cancelUrl: appUrl(`/pagamento/annullato?booking=${booking.id}`),
      webhookUrl: appUrl('/api/payments/webhook'),
      idempotencyKey,
      metadata: { bookingId: booking.id, reference: booking.reference },
    })

    const updated = await db
      .update(payments)
      .set({
        payId: result.payId,
        hostedUrl: result.redirectUrl,
        status: 'pending',
        rawCreateResponse: result.raw.slice(0, 8000),
        updatedAt: new Date(),
      })
      .where(eq(payments.id, id))
      .returning()
      .get()

    if (!updated) throw new AppError('PAYMENT_ERROR', 'Pagamento non salvato.', 500)
    return { payment: updated, redirectUrl: result.redirectUrl }
  } catch (error) {
    await db
      .update(payments)
      .set({ status: 'failed', updatedAt: new Date() })
      .where(eq(payments.id, id))
      .run()
    throw error
  }
}

async function updatePaymentAndBooking(
  db: DatabaseClient,
  payment: Payment,
  outcome: 'paid' | 'failed' | 'cancelled' | 'pending',
) {
  if (payment.status === 'paid' && outcome !== 'paid') return
  const now = new Date()
  await db.transaction(async (tx) => {
    await tx
      .update(payments)
      .set({
        status: outcome,
        paidAt: outcome === 'paid' ? now : payment.paidAt,
        updatedAt: now,
      })
      .where(eq(payments.id, payment.id))
      .run()
    await tx
      .insert(auditLogs)
      .values({
        action: `payment.${outcome}`,
        entityType: 'payment',
        entityId: payment.id,
        metadata: JSON.stringify({ bookingId: payment.bookingId, payId: payment.payId }),
      })
      .run()
  })

  if (outcome === 'paid') {
    await confirmBookingAfterPayment(db, payment.bookingId, payment.amountCents)
  } else if (outcome === 'failed' || outcome === 'cancelled') {
    await markBookingPaymentFailed(db, payment.bookingId)
  }
}

async function sendPaymentConfirmation(db: DatabaseClient, bookingId: string) {
  const booking = await getBookingDetails(db, bookingId)
  if (!booking?.customer) return
  const scheduled = booking.items.find((item) => item.scheduledStart)?.scheduledStart
  void sendMail({
    to: booking.customer.email,
    ...bookingConfirmedEmail({
      name: booking.customer.name,
      reference: booking.reference,
      scheduled: scheduled ? formatDateTime(scheduled) : null,
      totalCents: booking.totalCents,
      paymentStatus: 'Pagato online',
    }),
  })
}

export async function handleNexiWebhook(
  db: DatabaseClient,
  rawBody: string,
  headers: Headers,
): Promise<{ ok: true; ignored?: boolean; duplicate?: boolean }> {
  const verification = verifyNexiWebhook(rawBody, headers)
  if (!verification.valid) {
    throw new AppError('INVALID_SIGNATURE', verification.reason, 400)
  }

  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>
  } catch {
    throw errors.invalid('Payload webhook non valido.')
  }

  const payId = typeof payload.payId === 'string' ? payload.payId : undefined
  const incomingTransId = typeof payload.transId === 'string' ? payload.transId : undefined
  if (!payId && !incomingTransId) {
    throw errors.invalid('Webhook senza identificativo pagamento.')
  }

  let status = typeof payload.status === 'string' ? payload.status : ''
  let responseCode = typeof payload.responseCode === 'string' ? payload.responseCode : ''
  let amountCents = 0
  let currency = 'EUR'

  const amount = payload.amount as Record<string, unknown> | undefined
  if (amount) {
    amountCents = Number(amount.value ?? 0)
    if (typeof amount.currency === 'string') currency = amount.currency
  }

  if (verification.mode === 'basic') {
    if (!payId) throw errors.invalid('Webhook Basic senza payId.')
    const details = await getNexiPaymentDetails(payId)
    if (!details) {
      throw new AppError(
        'PAYMENT_NOT_VERIFIED',
        'Impossibile verificare il pagamento tramite l’API Nexi.',
        400,
      )
    }
    status = details.status
    responseCode = details.responseCode
    amountCents = details.amountCents
    currency = details.currency
  }

  const payment = payId
    ? await db.select().from(payments).where(eq(payments.payId, payId)).limit(1).get()
    : await db.select().from(payments).where(eq(payments.transId, incomingTransId!)).limit(1).get()

  if (!payment) return { ok: true, ignored: true }

  if (incomingTransId && incomingTransId !== payment.transId) {
    throw errors.invalid('Identificativo transazione del webhook non coerente.')
  }
  if (amountCents !== payment.amountCents || currency !== payment.currency) {
    console.error('[nexi] importo webhook non coerente', {
      expected: payment.amountCents,
      received: amountCents,
      currency,
    })
    throw errors.invalid('Importo del webhook non coerente con la prenotazione.')
  }

  const eventHash = createHash('sha256')
    .update(`${payId ?? payment.payId ?? ''}:${rawBody}`)
    .digest('hex')
  const existing = await db
    .select({ id: paymentEvents.id })
    .from(paymentEvents)
    .where(eq(paymentEvents.eventHash, eventHash))
    .limit(1)
    .get()
  if (existing) return { ok: true, duplicate: true }

  await db
    .insert(paymentEvents)
    .values({
      paymentId: payment.id,
      payId: payId ?? payment.payId,
      transId: incomingTransId ?? payment.transId,
      status,
      responseCode,
      eventHash,
      payload: rawBody.slice(0, 20000),
      signatureValid: verification.mode === 'enhanced',
    })
    .run()

  const normalized = status.toUpperCase()
  if (isSuccessfulNexiStatus(status, responseCode)) {
    if (payment.status !== 'paid') {
      await updatePaymentAndBooking(db, payment, 'paid')
      await sendPaymentConfirmation(db, payment.bookingId)
    }
    return { ok: true }
  }
  if (normalized.includes('CANCEL')) {
    await updatePaymentAndBooking(db, payment, 'cancelled')
    return { ok: true }
  }
  if (
    normalized === 'PENDING' ||
    normalized === 'AUTHORIZED_PENDING' ||
    responseCode === 'PENDING'
  ) {
    await updatePaymentAndBooking(db, payment, 'pending')
    return { ok: true }
  }

  await updatePaymentAndBooking(db, payment, 'failed')
  return { ok: true }
}

export async function syncPaymentFromReturn(
  db: DatabaseClient,
  payId: string,
): Promise<Payment | null> {
  const payment = await db.select().from(payments).where(eq(payments.payId, payId)).limit(1).get()
  if (!payment) return null
  if (payment.status === 'paid') return payment
  const details = await getNexiPaymentDetails(payId)
  if (!details) return payment

  if (isSuccessfulNexiStatus(details.status, details.responseCode)) {
    if (details.amountCents !== payment.amountCents || details.currency !== payment.currency) {
      console.error('[nexi] importo dettagli non coerente', {
        expected: payment.amountCents,
        received: details.amountCents,
      })
      return payment
    }
    await updatePaymentAndBooking(db, payment, 'paid')
    await sendPaymentConfirmation(db, payment.bookingId)
    return (
      (await db.select().from(payments).where(eq(payments.id, payment.id)).limit(1).get()) ??
      payment
    )
  }
  if (details.status.toUpperCase().includes('CANCEL')) {
    await updatePaymentAndBooking(db, payment, 'cancelled')
  } else if (!details.status) {
    await updatePaymentAndBooking(db, payment, 'pending')
  } else {
    await updatePaymentAndBooking(db, payment, 'failed')
  }
  return (
    (await db.select().from(payments).where(eq(payments.id, payment.id)).limit(1).get()) ?? payment
  )
}

export async function completeMockPayment(
  db: DatabaseClient,
  actor: SessionUser,
  payId: string,
  success: boolean,
): Promise<string> {
  const config = env()
  if (config.NODE_ENV === 'production' || config.NEXI_MODE !== 'mock') {
    throw errors.forbidden('La simulazione è disponibile solo fuori dalla produzione.')
  }
  const payment = await getPaymentForActor(db, actor, payId)
  if (payment.status !== 'paid') {
    await updatePaymentAndBooking(db, payment, success ? 'paid' : 'failed')
    if (success) await sendPaymentConfirmation(db, payment.bookingId)
  }
  return payment.bookingId
}
