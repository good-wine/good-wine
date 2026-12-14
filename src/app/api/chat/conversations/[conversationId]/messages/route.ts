import { handleApi, json, parseBody, requireApiUser } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import {
  getConversation,
  listMessages,
  markConversationAsRead,
  sendMessage,
} from '@/lib/services/chat-service'
import { sendMessageSchema } from '@/lib/validation'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const { conversationId } = await params
    const db = getDb()
    const conversation = await getConversation(db, conversationId, user.id, user.role === 'admin')
    if (!conversation) {
      return json({ error: { code: 'NOT_FOUND', message: 'Conversazione non trovata.' } }, 404)
    }
    if (user.role !== 'admin') {
      await markConversationAsRead(db, conversationId, user.id)
    }
    const messages = await listMessages(db, conversationId)
    return json({ ok: true, messages, conversation })
  })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  return handleApi(request, async () => {
    const user = await requireApiUser()
    const { conversationId } = await params
    const input = await parseBody(request, sendMessageSchema)
    const db = getDb()
    const conversation = await getConversation(db, conversationId, user.id, user.role === 'admin')
    if (!conversation) {
      return json({ error: { code: 'NOT_FOUND', message: 'Conversazione non trovata.' } }, 404)
    }
    const message = await sendMessage(db, conversationId, user.id, input.body)
    return json({ ok: true, message })
  })
}
