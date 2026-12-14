import { describe, it, expect, beforeEach, beforeAll } from 'vitest'
import { getDb, getDbBundle, runMigrations } from '../../db/client'
import {
  countUnreadForUser,
  createConversation,
  getConversation,
  listConversationsForAdmin,
  listConversationsForUser,
  listMessages,
  markConversationAsRead,
  sendMessage,
} from '../chat-service'
import { users } from '../../db/schema'

let db: ReturnType<typeof getDb>

beforeAll(async () => {
  const bundle = getDbBundle()
  db = bundle.db
  await runMigrations(bundle, './drizzle')
})

async function createUser(name: string, role: 'customer' | 'admin' = 'customer') {
  return await db
    .insert(users)
    .values({
      email: `${name.toLowerCase().replace(/\s+/g, '-')}-${crypto.randomUUID()}@test.it`,
      name,
      passwordHash: 'hash',
      role,
      emailVerifiedAt: new Date(),
    })
    .returning()
    .get()
}

describe('chat service', () => {
  let customer: Awaited<ReturnType<typeof createUser>>
  let admin: Awaited<ReturnType<typeof createUser>>

  beforeEach(async () => {
    customer = await createUser('Cliente Test')
    admin = await createUser('Admin Test', 'admin')
  })

  it('persists the first message when creating a conversation', async () => {
    const conversation = await createConversation(
      db,
      customer.id,
      'Preventivo sito',
      'Buongiorno, serve un sito.',
    )

    const messages = await listMessages(db, conversation.id)
    expect(messages).toHaveLength(1)
    expect(messages[0]?.body).toBe('Buongiorno, serve un sito.')
    expect(messages[0]?.senderId).toBe(customer.id)
    expect(conversation.lastMessageAt.getTime()).toBeGreaterThan(0)
  })

  it('creates an empty conversation when no initial body is provided', async () => {
    const conversation = await createConversation(db, customer.id, 'Solo oggetto')

    expect(await listMessages(db, conversation.id)).toHaveLength(0)
  })

  it('lists only the conversations owned by the customer', async () => {
    const own = await createConversation(db, customer.id, 'Mia conversazione')
    const other = await createUser('Altro Cliente')
    await createConversation(db, other.id, 'Altrui conversazione')

    const { rows, total } = await listConversationsForUser(db, customer.id)
    expect(total).toBe(1)
    expect(rows.map((row) => row.id)).toEqual([own.id])
  })

  it('lets admins read any conversation but blocks other customers', async () => {
    const conversation = await createConversation(db, customer.id, 'Richiesta')
    const other = await createUser('Estraneo')

    expect(await getConversation(db, conversation.id, other.id)).toBeNull()
    expect((await getConversation(db, conversation.id, admin.id, true))?.id).toBe(conversation.id)
  })

  it('computes unread messages from the other party and clears them on read', async () => {
    const conversation = await createConversation(db, customer.id, 'Preventivo')
    await sendMessage(db, conversation.id, admin.id, 'Ecco il preventivo.')
    await sendMessage(db, conversation.id, customer.id, 'Grazie, lo guardo.')

    expect(await countUnreadForUser(db, customer.id)).toBe(1)

    await markConversationAsRead(db, conversation.id, customer.id)
    expect(await countUnreadForUser(db, customer.id)).toBe(0)
  })

  it('exposes customer details to the admin listing', async () => {
    await createConversation(db, customer.id, 'Richiesta preventivo')

    const { rows } = await listConversationsForAdmin(db)
    expect(rows).toHaveLength(1)
    expect(rows[0]?.userName).toBe('Cliente Test')
    expect(rows[0]?.userEmail).toContain('cliente-test-')
  })
})
