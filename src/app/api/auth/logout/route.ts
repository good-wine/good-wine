import { handleApi, json } from '@/lib/api'
import { destroySession } from '@/lib/auth/session'

export async function POST(request: Request) {
  return handleApi(request, async () => {
    await destroySession()
    return json({ ok: true })
  })
}
