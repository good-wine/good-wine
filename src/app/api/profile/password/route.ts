import { handleApi, json, parseBody, requireApiUser, userAgent } from '@/lib/api'
import { clientIp, rateLimit } from '@/lib/auth/rate-limit'
import { createSession } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { changePassword } from '@/lib/services/auth-service'
import { changePasswordSchema } from '@/lib/validation'

export async function PATCH(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const db = getDb()
    await rateLimit(db, `password-change:${user.id}:${clientIp(request)}`, 5, 60 * 60_000)
    const input = await parseBody(request, changePasswordSchema)
    await changePassword(db, user.id, input.currentPassword, input.password)
    await createSession(user.id, userAgent(request))
    return json({ ok: true, message: 'Password aggiornata. Le altre sessioni sono state chiuse.' })
  })
}
