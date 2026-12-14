import { handleApi, json, parseBody, requireApiAdmin } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { adminUpdateBooking } from '@/lib/services/booking-service'
import { adminBookingActionSchema } from '@/lib/validation'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(request, async () => {
    const admin = await requireApiAdmin()
    const { id } = await params
    const input = await parseBody(request, adminBookingActionSchema)
    const booking = await adminUpdateBooking(getDb(), admin.id, id, input.action, input.adminNote)
    return json({ ok: true, bookingId: booking.id, status: booking.status })
  })
}
