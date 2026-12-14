import { handleApi, json, parseBody, requireApiUser } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { createConversation, listConversationsForUser } from '@/lib/services/chat-service'
import { createConversationSchema } from '@/lib/validation'

export async function GET(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const db = getDb()
    const { rows } = await listConversationsForUser(db, user.id)
    return json({ ok: true, conversations: rows })
  })
}

export async function POST(request: Request) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const input = await parseBody(request, createConversationSchema)
    const db = getDb()
    const conversation = await createConversation(db, user.id, input.subject, input.body)
    return json({ ok: true, conversationId: conversation.id, conversation })
  })
}
