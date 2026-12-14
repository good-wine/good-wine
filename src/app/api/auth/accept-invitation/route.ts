import { handleApi, json, parseBody, userAgent } from '@/lib/api'
import { createSession } from '@/lib/auth/session'
import { getDb } from '@/lib/db/client'
import { acceptInvitation } from '@/lib/services/auth-service'
import { acceptInvitationSchema } from '@/lib/validation'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const input = await parseBody(request, acceptInvitationSchema)
    const result = await acceptInvitation(getDb(), input)
    await createSession(result.userId, userAgent(request))
    return json({ ok: true, redirect: '/dashboard?invito-accettato=1' })
  })
}
