import { handleApi, json, parseBody, requireApiUser } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { getDb } from '@/lib/db/client'
import { isAppError } from '@/lib/errors'
import { createBooking } from '@/lib/services/booking-service'
import { createPaymentSession } from '@/lib/services/payment-service'
import { bookingCreateSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const db = getDb()
    await rateLimit(db, `booking:create:${user.id}:${clientIp(request)}`, 10, 60 * 60_000)
    const input = await parseBody(request, bookingCreateSchema)
    const result = await createBooking(db, user, input)

    let redirectUrl: string | undefined
    let paymentError: string | undefined
    if (result.paymentRequired) {
      try {
        const payment = await createPaymentSession(db, user, result.booking.id)
        redirectUrl = payment.redirectUrl
      } catch (error) {
        paymentError = isAppError(error)
          ? error.message
          : 'La prenotazione è stata salvata, ma il pagamento non è partito. Riprova dalla dashboard.'
      }
    }

    return json({
      ok: true,
      bookingId: result.booking.id,
      reference: result.booking.reference,
      redirectUrl,
      paymentError,
    })
  })
}
