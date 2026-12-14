import { handleApi, json, parseBody, userAgent } from '@/lib/api'
import { createSession } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { verifyEmailToken } from '@/lib/services/auth-service'
import { verifyEmailSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const { token } = await parseBody(request, verifyEmailSchema)
    const user = await verifyEmailToken(getDb(), token)
    await createSession(user.id, userAgent(request))
    return json({ ok: true, redirect: '/dashboard?email-verificata=1' })
  })
}
