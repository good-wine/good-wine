import { and, count, desc, eq, isNull, ne } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import { conversations, messages, users, type Conversation, type Message } from '../db/schema'

export async function createConversation(
  db: DatabaseClient,
  userId: string,
  subject: string,
  body?: string,
): Promise<Conversation> {
  const conversation = await db.insert(conversations).values({ userId, subject }).returning().get()

  if (body?.trim()) {
    await await sendMessage(db, conversation.id, userId, body.trim())
  }

  return (
    (await db.select().from(conversations).where(eq(conversations.id, conversation.id)).get()) ??
    conversation
  )
}

export async function listConversationsForUser(
  db: DatabaseClient,
  userId: string,
): Promise<{ rows: Conversation[]; total: number }> {
  const rows = await db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.lastMessageAt))
    .all()
  const total = rows.length
  return { rows, total }
}

export async function listConversationsForAdmin(db: DatabaseClient): Promise<{
  rows: (Conversation & { userName: string; userEmail: string })[]
  total: number
}> {
  const rows = await db
    .select({
      id: conversations.id,
      userId: conversations.userId,
      subject: conversations.subject,
      status: conversations.status,
      lastMessageAt: conversations.lastMessageAt,
      createdAt: conversations.createdAt,
      updatedAt: conversations.updatedAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(conversations)
    .innerJoin(users, eq(conversations.userId, users.id))
    .orderBy(desc(conversations.lastMessageAt))
    .all()
  return { rows, total: rows.length }
}

export async function getConversation(
  db: DatabaseClient,
  conversationId: string,
  userId: string,
  isAdmin = false,
): Promise<Conversation | null> {
  const conversation = await db
    .select()
    .from(conversations)
    .where(eq(conversations.id, conversationId))
    .get()

  if (!conversation) return null
  if (!isAdmin && conversation.userId !== userId) return null
  return conversation
}

export async function sendMessage(
  db: DatabaseClient,
  conversationId: string,
  senderId: string,
  body: string,
): Promise<Message> {
  const message = await db
    .insert(messages)
    .values({ conversationId, senderId, body })
    .returning()
    .get()

  await db
    .update(conversations)
    .set({ lastMessageAt: new Date(), updatedAt: new Date() })
    .where(eq(conversations.id, conversationId))
    .run()

  return message
}

export async function listMessages(db: DatabaseClient, conversationId: string): Promise<Message[]> {
  return await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(messages.createdAt)
    .all()
}

export async function countUnreadForUser(db: DatabaseClient, userId: string): Promise<number> {
  const result = await db
    .select({ total: count() })
    .from(conversations)
    .innerJoin(messages, eq(conversations.id, messages.conversationId))
    .where(
      and(eq(conversations.userId, userId), ne(messages.senderId, userId), isNull(messages.readAt)),
    )
    .get()
  return result?.total ?? 0
}

export async function markConversationAsRead(
  db: DatabaseClient,
  conversationId: string,
  userId: string,
): Promise<void> {
  await db
    .update(messages)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(messages.conversationId, conversationId),
        ne(messages.senderId, userId),
        isNull(messages.readAt),
      ),
    )
    .run()
}
