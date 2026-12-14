import { handleApi, json, requireApiAdmin } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { listConversationsForAdmin } from '@/lib/services/chat-service'

export async function GET(request: Request) {
  return handleApi(request, async () => {
    await requireApiAdmin()
    const db = getDb()
    const { rows } = await listConversationsForAdmin(db)
    return json({ ok: true, conversations: rows })
  })
}
