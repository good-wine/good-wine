import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

const now = () => new Date()

export const companies = sqliteTable(
  'companies',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text('name').notNull(),
    vatNumber: text('vat_number').notNull(),
    taxCode: text('tax_code'),
    billingEmail: text('billing_email').notNull(),
    phone: text('phone'),
    address: text('address').notNull(),
    city: text('city').notNull(),
    postalCode: text('postal_code').notNull(),
    country: text('country').notNull().default('IT'),
    sdiCode: text('sdi_code'),
    pec: text('pec'),
    status: text('status', { enum: ['pending', 'approved', 'rejected'] })
      .notNull()
      .default('pending'),
    approvedAt: integer('approved_at', { mode: 'timestamp_ms' }),
    rejectionReason: text('rejection_reason'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [index('companies_status_idx').on(table.status)],
)

export const users = sqliteTable(
  'users',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    name: text('name').notNull(),
    role: text('role', { enum: ['customer', 'admin'] })
      .notNull()
      .default('customer'),
    emailVerifiedAt: integer('email_verified_at', { mode: 'timestamp_ms' }),
    companyId: text('company_id').references(() => companies.id, { onDelete: 'set null' }),
    companyRole: text('company_role', { enum: ['owner', 'member'] }),
    totpSecret: text('totp_secret'),
    totpEnabledAt: integer('totp_enabled_at', { mode: 'timestamp_ms' }),
    totpBackupCodeHashes: text('totp_backup_code_hashes'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [
    uniqueIndex('users_email_unique').on(table.email),
    index('users_company_idx').on(table.companyId),
  ],
)

export const sessions = sqliteTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    lastUsedAt: integer('last_used_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    userAgent: text('user_agent'),
  },
  (table) => [
    index('sessions_user_idx').on(table.userId),
    index('sessions_expires_idx').on(table.expiresAt),
  ],
)

export const authTokens = sqliteTable(
  'auth_tokens',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    tokenHash: text('token_hash').notNull(),
    type: text('type', {
      enum: ['email_verification', 'password_reset', 'company_invitation'],
    }).notNull(),
    userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
    companyId: text('company_id').references(() => companies.id, { onDelete: 'cascade' }),
    invitedByUserId: text('invited_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    email: text('email').notNull(),
    role: text('role', { enum: ['owner', 'member'] }),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    usedAt: integer('used_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [
    uniqueIndex('auth_tokens_token_hash_unique').on(table.tokenHash),
    index('auth_tokens_email_type_idx').on(table.email, table.type),
    index('auth_tokens_company_idx').on(table.companyId),
  ],
)

export const availabilitySlots = sqliteTable(
  'availability_slots',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    startsAt: integer('starts_at', { mode: 'timestamp_ms' }).notNull(),
    endsAt: integer('ends_at', { mode: 'timestamp_ms' }).notNull(),
    status: text('status', { enum: ['open', 'blocked'] })
      .notNull()
      .default('open'),
    note: text('note'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [index('availability_slots_starts_idx').on(table.startsAt)],
)

export const bookings = sqliteTable(
  'bookings',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    reference: text('reference').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'restrict' }),
    companyId: text('company_id').references(() => companies.id, { onDelete: 'set null' }),
    status: text('status', { enum: ['pending', 'confirmed', 'cancelled', 'completed'] })
      .notNull()
      .default('pending'),
    paymentStatus: text('payment_status', {
      enum: ['not_required', 'pending', 'paid', 'failed', 'refund_pending', 'refunded'],
    })
      .notNull()
      .default('not_required'),
    totalCents: integer('total_cents').notNull().default(0),
    paymentDueCents: integer('payment_due_cents').notNull().default(0),
    paidCents: integer('paid_cents').notNull().default(0),
    currency: text('currency').notNull().default('EUR'),
    customerNote: text('customer_note'),
    adminNote: text('admin_note'),
    confirmedAt: integer('confirmed_at', { mode: 'timestamp_ms' }),
    cancelledAt: integer('cancelled_at', { mode: 'timestamp_ms' }),
    cancelledBy: text('cancelled_by', { enum: ['customer', 'admin'] }),
    completedAt: integer('completed_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [
    uniqueIndex('bookings_reference_unique').on(table.reference),
    index('bookings_user_idx').on(table.userId),
    index('bookings_status_idx').on(table.status),
  ],
)

export const bookingItems = sqliteTable(
  'booking_items',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bookingId: text('booking_id')
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    serviceSlug: text('service_slug').notNull(),
    serviceName: text('service_name').notNull(),
    kind: text('kind', { enum: ['appointment', 'hourly', 'project', 'package'] }).notNull(),
    quantity: integer('quantity').notNull().default(1),
    unitPriceCents: integer('unit_price_cents').notNull(),
    totalCents: integer('total_cents').notNull(),
    vatRate: integer('vat_rate').notNull().default(22),
    requiresPayment: integer('requires_payment', { mode: 'boolean' }).notNull().default(false),
    slotId: text('slot_id').references(() => availabilitySlots.id, { onDelete: 'set null' }),
    scheduledStart: integer('scheduled_start', { mode: 'timestamp_ms' }),
    scheduledEnd: integer('scheduled_end', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [index('booking_items_booking_idx').on(table.bookingId)],
)

export const appointmentReservations = sqliteTable(
  'appointment_reservations',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slotId: text('slot_id')
      .notNull()
      .references(() => availabilitySlots.id, { onDelete: 'restrict' }),
    bookingId: text('booking_id')
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    bookingItemId: text('booking_item_id')
      .notNull()
      .references(() => bookingItems.id, { onDelete: 'cascade' }),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    releasedAt: integer('released_at', { mode: 'timestamp_ms' }),
  },
  (table) => [
    uniqueIndex('appointment_reservations_active_slot_unique')
      .on(table.slotId)
      .where(sql`${table.active} = 1`),
    index('appointment_reservations_booking_idx').on(table.bookingId),
  ],
)

export const payments = sqliteTable(
  'payments',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bookingId: text('booking_id')
      .notNull()
      .references(() => bookings.id, { onDelete: 'restrict' }),
    provider: text('provider').notNull().default('nexi'),
    transId: text('trans_id').notNull(),
    payId: text('pay_id'),
    amountCents: integer('amount_cents').notNull(),
    currency: text('currency').notNull().default('EUR'),
    status: text('status', {
      enum: ['created', 'pending', 'paid', 'failed', 'cancelled', 'refunded'],
    })
      .notNull()
      .default('created'),
    hostedUrl: text('hosted_url'),
    idempotencyKey: text('idempotency_key').notNull(),
    rawCreateResponse: text('raw_create_response'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    paidAt: integer('paid_at', { mode: 'timestamp_ms' }),
  },
  (table) => [
    uniqueIndex('payments_trans_id_unique').on(table.transId),
    uniqueIndex('payments_pay_id_unique').on(table.payId),
    uniqueIndex('payments_idempotency_key_unique').on(table.idempotencyKey),
    index('payments_booking_idx').on(table.bookingId),
  ],
)

export const paymentEvents = sqliteTable(
  'payment_events',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    paymentId: text('payment_id').references(() => payments.id, { onDelete: 'set null' }),
    payId: text('pay_id'),
    transId: text('trans_id'),
    status: text('status'),
    responseCode: text('response_code'),
    eventHash: text('event_hash').notNull(),
    payload: text('payload').notNull(),
    signatureValid: integer('signature_valid', { mode: 'boolean' }).notNull().default(false),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [uniqueIndex('payment_events_hash_unique').on(table.eventHash)],
)

export const contactMessages = sqliteTable(
  'contact_messages',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text('name').notNull(),
    email: text('email').notNull(),
    company: text('company'),
    phone: text('phone'),
    subject: text('subject').notNull(),
    message: text('message').notNull(),
    privacyAccepted: integer('privacy_accepted', { mode: 'boolean' }).notNull().default(false),
    status: text('status', { enum: ['new', 'read', 'archived'] })
      .notNull()
      .default('new'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [index('contact_messages_created_idx').on(table.createdAt)],
)

export const conversations = sqliteTable(
  'conversations',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    subject: text('subject').notNull(),
    status: text('status', { enum: ['open', 'closed'] })
      .notNull()
      .default('open'),
    lastMessageAt: integer('last_message_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [
    index('conversations_user_idx').on(table.userId),
    index('conversations_status_idx').on(table.status),
  ],
)

export const messages = sqliteTable(
  'messages',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    senderId: text('sender_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    readAt: integer('read_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [
    index('messages_conversation_idx').on(table.conversationId),
    index('messages_created_idx').on(table.createdAt),
  ],
)

export const mfaChallenges = sqliteTable(
  'mfa_challenges',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    tokenHash: text('token_hash').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    attempts: integer('attempts').notNull().default(0),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    usedAt: integer('used_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [
    uniqueIndex('mfa_challenges_token_hash_unique').on(table.tokenHash),
    index('mfa_challenges_user_idx').on(table.userId),
  ],
)

export const rateLimits = sqliteTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  resetAt: integer('reset_at', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
})

export const auditLogs = sqliteTable(
  'audit_logs',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    actorUserId: text('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    metadata: text('metadata'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(now),
  },
  (table) => [index('audit_logs_created_idx').on(table.createdAt)],
)

export type User = typeof users.$inferSelect
export type Company = typeof companies.$inferSelect
export type Booking = typeof bookings.$inferSelect
export type BookingItem = typeof bookingItems.$inferSelect
export type AvailabilitySlot = typeof availabilitySlots.$inferSelect
export type Payment = typeof payments.$inferSelect
export type ContactMessage = typeof contactMessages.$inferSelect
export type Conversation = typeof conversations.$inferSelect
export type Message = typeof messages.$inferSelect
