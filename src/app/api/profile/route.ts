import { handleApi, json, parseBody, requireApiUser } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { updateProfile } from '@/lib/services/auth-service'
import { profileSchema } from '@/lib/validation'

export async function PATCH(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const input = await parseBody(request, profileSchema)
    await updateProfile(getDb(), user.id, input.name)
    return json({ ok: true })
  })
}
