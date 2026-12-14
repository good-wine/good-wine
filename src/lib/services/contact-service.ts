import { and, count, desc, eq } from 'drizzle-orm'
import type { DatabaseClient } from '../db/client'
import { contactMessages } from '../db/schema'
import type { ContactMessage } from '../db/schema'
import { contactRecipient } from '../env'
import { sendMail } from '../mail'
import { contactNotificationEmail } from '../email-templates'
import type { ContactInput } from '../validation'

export async function submitContactMessage(
  db: DatabaseClient,
  input: ContactInput,
): Promise<{ id: string; emailSent: boolean }> {
  const message = await db
    .insert(contactMessages)
    .values({
      name: input.name,
      email: input.email,
      company: input.company ?? null,
      phone: input.phone ?? null,
      subject: input.subject,
      message: input.message,
      privacyAccepted: true,
      status: 'new',
    })
    .returning({ id: contactMessages.id })
    .get()

  const mail = contactNotificationEmail({
    name: input.name,
    email: input.email,
    company: input.company,
    phone: input.phone,
    subject: input.subject,
    message: input.message,
  })
  const sent = await sendMail({ to: contactRecipient(), ...mail })
  return { id: message.id, emailSent: sent.ok }
}

export async function listContactMessages(
  db: DatabaseClient,
  options: { status?: ContactMessage['status']; limit?: number; offset?: number } = {},
): Promise<{ rows: ContactMessage[]; total: number }> {
  const where = options.status ? eq(contactMessages.status, options.status) : undefined
  const rows = await db
    .select()
    .from(contactMessages)
    .where(where)
    .orderBy(desc(contactMessages.createdAt))
    .limit(options.limit ?? 50)
    .offset(options.offset ?? 0)
    .all()
  const totalRow = await db.select({ total: count() }).from(contactMessages).where(where).get()
  const total = totalRow?.total ?? 0
  return { rows, total }
}

export async function countNewContactMessages(db: DatabaseClient): Promise<number> {
  const row = await db
    .select({ total: count() })
    .from(contactMessages)
    .where(and(eq(contactMessages.status, 'new')))
    .get()
  return row?.total ?? 0
}

export async function updateContactStatus(
  db: DatabaseClient,
  id: string,
  status: ContactMessage['status'],
): Promise<void> {
  await db.update(contactMessages).set({ status }).where(eq(contactMessages.id, id)).run()
}
