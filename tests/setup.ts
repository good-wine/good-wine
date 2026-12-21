import { vi, beforeAll, afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { runMigrations, getDbBundle } from '../src/lib/db/client'

vi.mock('next/navigation', () => ({
  useRouter() {
    return { push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }
  },
  usePathname() {
    return '/'
  },
  useSearchParams() {
    return new URLSearchParams()
  },
}))

vi.mock('next/headers', () => ({
  cookies() {
    return {
      get: vi.fn(),
      set: vi.fn(),
      delete: vi.fn(),
      has: vi.fn(),
    }
  },
  headers() {
    return new Headers()
  },
}))

vi.mock('next-themes', () => ({
  useTheme() {
    return { theme: 'system', resolvedTheme: 'light', setTheme: vi.fn() }
  },
}))

vi.mock('../src/lib/env', () => ({
  env: () => ({
    NODE_ENV: 'test',
    APP_URL: 'http://localhost:3000',
    DATABASE_PATH: ':memory:',
    DATABASE_URL: undefined,
    DATABASE_AUTH_TOKEN: undefined,
    SESSION_SECRET: 'test-secret-key-for-testing-only-32chars',
    SESSION_TTL_DAYS: 30,
    ADMIN_EMAIL: 'admin@test.local',
    ADMIN_PASSWORD: 'TestPassword123!',
    SEED_DEMO: false,
    MAIL_MODE: 'console',
    MAIL_FROM: 'Test <no-reply@test.local>',
    CONTACT_TO_EMAIL: undefined,
    SMTP_HOST: undefined,
    SMTP_PORT: 587,
    SMTP_SECURE: false,
    SMTP_USER: undefined,
    SMTP_PASS: undefined,
    NEXI_MODE: 'mock',
    NEXI_BASE_URL: 'https://test.paygate.nexigroup.com',
    NEXI_API_PATH: '/api/v2/payments/sessions',
    NEXI_API_KEY: undefined,
    NEXI_AUTH_HEADER: 'X-API-Key',
    NEXI_AUTH_SCHEME: undefined,
    NEXI_WEBHOOK_SECRET: undefined,
    NEXI_TIMEOUT_MS: 15000,
    BOOKING_CUTOFF_HOURS: 24,
    BOOKING_MAX_ADVANCE_DAYS: 90,
    NEXT_PUBLIC_ADSENSE_CLIENT_ID: undefined,
    NEXT_PUBLIC_ADSENSE_VERIFICATION: undefined,
    NEXT_PUBLIC_ADSENSE_ACCOUNT: undefined,
    NEXT_PUBLIC_AHREFS_ANALYTICS_KEY: undefined,
  }),
  appUrl: (path = '') => `http://localhost:3000${path}`,
  isProduction: () => false,
  isPlaceholderValue: (value?: string) =>
    !value || /^REPLACE_WITH_|placeholder|changeme/i.test(value.trim()),
}))

beforeAll(async () => {
  // Force re-creation of the global database
  const globalForDb = globalThis as unknown as { __gbDb?: unknown }
  globalForDb.__gbDb = undefined

  const bundle = getDbBundle()
  await runMigrations(bundle, './drizzle')

  // Verify migrations applied
  const result = await bundle.client.execute("SELECT name FROM sqlite_master WHERE type='table'")
  console.log(
    'Tables created:',
    result.rows
      .map((row) => String(row.name))
      .sort()
      .join(', '),
  )
})

afterEach(async () => {
  cleanup()
  vi.clearAllMocks()
  const { client } = getDbBundle()
  for (const table of [
    'payment_events',
    'mfa_challenges',
    'auth_tokens',
    'messages',
    'conversations',
    'companies',
    'payments',
    'bookings',
    'users',
    'contact_messages',
    'appointment_reservations',
    'booking_items',
    'availability_slots',
    'audit_logs',
    'sessions',
    'rate_limits',
  ]) {
    await client.execute(`DELETE FROM ${table};`)
  }
})
