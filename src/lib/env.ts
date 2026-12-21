import { z } from 'zod'

const booleanFromString = z
  .enum(['true', 'false', '1', '0', ''])
  .optional()
  .transform((value) => value === 'true' || value === '1')

const optionalString = z
  .string()
  .optional()
  .transform((value) => (value?.trim() ? value.trim() : undefined))

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  DATABASE_PATH: z.string().min(1).default('./data/app.db'),
  DATABASE_URL: optionalString,
  DATABASE_AUTH_TOKEN: optionalString,
  SESSION_SECRET: z.string().min(32).default('sviluppo-locale-cambia-questa-chiave-segreta-2026'),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  ADMIN_EMAIL: z.string().email().default('admin@buonvino.local'),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  SEED_DEMO: booleanFromString,
  MAIL_MODE: z.enum(['console', 'smtp']).default('console'),
  MAIL_FROM: z.string().min(3).default('Giuliano Buonvino <no-reply@buonvino.local>'),
  CONTACT_TO_EMAIL: optionalString,
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: booleanFromString,
  SMTP_USER: optionalString,
  SMTP_PASS: optionalString,
  NEXI_MODE: z.enum(['mock', 'live']).default('mock'),
  NEXI_BASE_URL: z.string().url().default('https://test.paygate.nexigroup.com'),
  NEXI_API_PATH: z.string().min(1).default('/api/v2/payments/sessions'),
  NEXI_API_KEY: optionalString,
  NEXI_AUTH_HEADER: z.string().min(1).default('X-API-Key'),
  NEXI_AUTH_SCHEME: optionalString,
  NEXI_WEBHOOK_SECRET: optionalString,
  NEXI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(15000),
  BOOKING_CUTOFF_HOURS: z.coerce.number().int().min(0).max(336).default(24),
  NEXT_PUBLIC_ADSENSE_CLIENT_ID: optionalString,
  NEXT_PUBLIC_ADSENSE_VERIFICATION: optionalString,
  NEXT_PUBLIC_ADSENSE_ACCOUNT: optionalString,
  NEXT_PUBLIC_AHREFS_ANALYTICS_KEY: optionalString,
})

export type Env = z.infer<typeof envSchema>

let cached: Env | undefined

export function parseEnvironment(source: NodeJS.ProcessEnv): Env {
  const parsed = envSchema.safeParse(source)
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ')
    throw new Error(`Configurazione ambiente non valida: ${details}`)
  }
  const value = parsed.data

  if (
    value.NODE_ENV === 'production' &&
    value.SESSION_SECRET.startsWith('sviluppo-locale') &&
    !value.SESSION_SECRET.includes('miachiave')
  ) {
    throw new Error('SESSION_SECRET deve essere impostata in produzione (minimo 32 caratteri).')
  }
  if (value.NODE_ENV === 'production' && !value.ADMIN_PASSWORD) {
    throw new Error('ADMIN_PASSWORD è obbligatoria in produzione.')
  }
  if (
    value.NODE_ENV === 'production' &&
    (!value.APP_URL.startsWith('https://') ||
      /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(value.APP_URL))
  ) {
    throw new Error(
      'APP_URL deve essere un URL HTTPS pubblico in produzione (es. https://www.goodwine.click).',
    )
  }
  if (value.NODE_ENV === 'production' && value.NEXI_MODE === 'mock') {
    throw new Error('NEXI_MODE=mock non è ammesso in produzione. Configura NEXI_MODE=live.')
  }
  if (value.NODE_ENV === 'production' && value.SEED_DEMO) {
    throw new Error('SEED_DEMO non è ammesso in produzione.')
  }
  if (value.NEXI_MODE === 'live' && !value.NEXI_API_KEY) {
    throw new Error('NEXI_API_KEY è obbligatoria quando NEXI_MODE=live.')
  }
  if (value.NEXI_MODE === 'live' && !value.NEXI_WEBHOOK_SECRET) {
    throw new Error('NEXI_WEBHOOK_SECRET è obbligatoria quando NEXI_MODE=live.')
  }
  if (value.DATABASE_URL) {
    const url = value.DATABASE_URL
    const isRemote =
      url.startsWith('libsql://') || url.startsWith('https://') || url.startsWith('wss://')
    const isLocalhost = /(^|\/\/)(localhost|127\.0\.0\.1)(:|\/)/.test(url)
    if (isRemote && !isLocalhost && !value.DATABASE_AUTH_TOKEN) {
      throw new Error('DATABASE_AUTH_TOKEN è obbligatoria per DATABASE_URL remoto (Turso/libSQL).')
    }
  }
  if (value.MAIL_MODE === 'smtp' && !value.SMTP_HOST) {
    throw new Error('SMTP_HOST è obbligatoria quando MAIL_MODE=smtp.')
  }
  if (value.MAIL_MODE === 'smtp' && (!value.SMTP_USER || !value.SMTP_PASS)) {
    throw new Error('SMTP_USER e SMTP_PASS sono obbligatorie quando MAIL_MODE=smtp.')
  }
  if (
    value.NODE_ENV === 'production' &&
    value.MAIL_MODE === 'smtp' &&
    /@(?:[^@\s]+\.)?local\b/i.test(value.MAIL_FROM)
  ) {
    throw new Error('MAIL_FROM deve essere un indirizzo pubblico in produzione.')
  }

  return value
}

export function isPlaceholderValue(value: string | undefined): boolean {
  if (!value) return true
  return /^REPLACE_WITH_|placeholder|changeme/i.test(value.trim())
}

export function env(): Env {
  if (cached) return cached
  cached = parseEnvironment(process.env)
  return cached
}

export function isProduction() {
  return env().NODE_ENV === 'production'
}

export function appUrl(path = '') {
  const base = env().APP_URL.replace(/\/$/, '')
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

export function contactRecipient() {
  return env().CONTACT_TO_EMAIL ?? env().ADMIN_EMAIL
}
