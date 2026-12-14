import { loadEnvFile } from 'node:process'
import { closeDatabase, createDatabase, runMigrations } from './client'
import { seedDatabase } from './seed-data'
import { env } from '../env'
import {
  auditLogs,
  availabilitySlots,
  authTokens,
  bookingItems,
  bookings,
  companies,
  contactMessages,
  conversations,
  mfaChallenges,
  messages,
  paymentEvents,
  payments,
  rateLimits,
  appointmentReservations,
  sessions,
  users,
} from './schema'

for (const file of ['.env.local', '.env']) {
  try {
    loadEnvFile(file)
  } catch {
    // file opzionale
  }
}

const value = env()

// Protezione 1: conferma esplicita richiesta
if (process.env.RESET_CONFIRM !== '1') {
  throw new Error('Imposta RESET_CONFIRM=1 per confermare lo svuotamento del database remoto.')
}

// Protezione 2: su produzione serve anche RESET_PRODUCTION=1
if (value.NODE_ENV === 'production' && process.env.RESET_PRODUCTION !== '1') {
  throw new Error('Su produzione imposta anche RESET_PRODUCTION=1 per confermare il reset.')
}

if (!value.DATABASE_URL || value.DATABASE_URL.startsWith('file:')) {
  throw new Error(
    'Questo script è solo per DATABASE_URL remoto (Turso). Usa db:reset per i file locali.',
  )
}

if (!value.DATABASE_AUTH_TOKEN) {
  throw new Error('DATABASE_AUTH_TOKEN è obbligatoria per DATABASE_URL remoto.')
}

// Tabelle in ordine di dipendenza (quelle referenziate per ultime)
// per rispettare le foreign key durante il DELETE.
const tables = [
  { name: 'audit_logs', table: auditLogs },
  { name: 'mfa_challenges', table: mfaChallenges },
  { name: 'messages', table: messages },
  { name: 'conversations', table: conversations },
  { name: 'payment_events', table: paymentEvents },
  { name: 'payments', table: payments },
  { name: 'appointment_reservations', table: appointmentReservations },
  { name: 'booking_items', table: bookingItems },
  { name: 'bookings', table: bookings },
  { name: 'availability_slots', table: availabilitySlots },
  { name: 'auth_tokens', table: authTokens },
  { name: 'sessions', table: sessions },
  { name: 'users', table: users },
  { name: 'companies', table: companies },
  { name: 'rate_limits', table: rateLimits },
  { name: 'contact_messages', table: contactMessages },
]

const bundle = createDatabase()
try {
  console.info('[reset-remote] svuotamento tabelle in corso...')
  for (const { name, table } of tables) {
    await bundle.db.delete(table)
    console.info(`[reset-remote] svuotata ${name}`)
  }

  console.info('[reset-remote] ridefinizione schema...')
  await runMigrations(bundle)

  console.info('[reset-remote] seeding dati iniziali...')
  const summary = await seedDatabase(bundle.db)

  console.info('[reset-remote] completato', summary)
  if (summary.demoSeeded) {
    console.info(
      '[reset-remote] account demo: cliente@example.com / ClienteDemo123! · luca@studioaurora.example / AziendaDemo123!',
    )
  }
} finally {
  closeDatabase(bundle)
}
