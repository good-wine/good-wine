import { handleApi, json, parseBody, requireApiUser } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { cancelBookingForCustomer, updateBookingForCustomer } from '@/lib/services/booking-service'
import { bookingUpdateSchema } from '@/lib/validation'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const { id } = await params
    const input = await parseBody(request, bookingUpdateSchema)
    const booking = await updateBookingForCustomer(getDb(), user, id, input)
    return json({ ok: true, bookingId: booking.id })
  })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const { id } = await params
    const booking = await cancelBookingForCustomer(getDb(), user, id)
    return json({ ok: true, bookingId: booking.id })
  })
}
