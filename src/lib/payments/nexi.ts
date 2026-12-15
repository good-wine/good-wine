import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { AppError } from '../errors'
import { env, isPlaceholderValue } from '../env'

export type NexiCustomer = {
  email: string
  firstName: string
  lastName: string
  customerType: 'INDIVIDUAL' | 'BUSINESS'
  companyName?: string
  companyVatId?: string
}

export type NexiOrderItem = {
  name: string
  quantity: number
  unitPriceCents: number
  totalCents: number
}

export type CreateNexiSessionInput = {
  transId: string
  amountCents: number
  description: string
  merchantReference: string
  customer: NexiCustomer
  items: NexiOrderItem[]
  returnUrl: string
  cancelUrl: string
  webhookUrl: string
  idempotencyKey: string
  metadata?: Record<string, string>
}

export type CreateNexiSessionResult = {
  payId: string
  transId: string
  redirectUrl: string
  raw: string
}

export type NexiPaymentDetails = {
  payId: string
  transId: string
  status: string
  responseCode: string
  responseDescription?: string
  amountCents: number
  currency: string
}

function apiBasePath(): string {
  const configured = env().NEXI_API_PATH.replace(/\/$/, '')
  return configured.replace(/\/payments\/sessions$/, '') || '/api/v2'
}

function liveConfigProblems(): string[] {
  const config = env()
  if (config.NEXI_MODE === 'mock') return []
  const problems: string[] = []
  if (isPlaceholderValue(config.NEXI_API_KEY)) problems.push('NEXI_API_KEY reale')
  if (isPlaceholderValue(config.NEXI_WEBHOOK_SECRET)) problems.push('NEXI_WEBHOOK_SECRET reale')
  if (
    /test\.paygate\.nexigroup\.com/i.test(config.NEXI_BASE_URL) ||
    /localhost|127\.0\.0\.1/i.test(config.NEXI_BASE_URL)
  ) {
    problems.push('NEXI_BASE_URL di produzione')
  }
  return problems
}

function assertLiveNexiReady(): void {
  const problems = liveConfigProblems()
  if (problems.length > 0) {
    console.error(`[nexi] configurazione live incompleta: ${problems.join(', ')}`)
    throw new AppError(
      'NEXI_NOT_CONFIGURED',
      'Il servizio di pagamento non è ancora configurato. Contatta Giuliano.',
      503,
    )
  }
}

function apiUrl(path: string): string {
  return `${env().NEXI_BASE_URL.replace(/\/$/, '')}${path}`
}

function authHeaders(): Record<string, string> {
  const config = env()
  if (!config.NEXI_API_KEY) return {}
  const value = config.NEXI_AUTH_SCHEME
    ? `${config.NEXI_AUTH_SCHEME} ${config.NEXI_API_KEY}`
    : config.NEXI_API_KEY
  return { [config.NEXI_AUTH_HEADER]: value }
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(env().NEXI_TIMEOUT_MS) })
}

function parseJson(raw: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

function getRedirectUrl(data: Record<string, unknown>): string | undefined {
  const links = data._links as Record<string, unknown> | undefined
  const redirect = links?.redirect as Record<string, unknown> | undefined
  const candidate = redirect?.href ?? data.redirectUrl ?? data.hostedPage
  return typeof candidate === 'string' ? candidate : undefined
}

export async function createNexiSession(
  input: CreateNexiSessionInput,
): Promise<CreateNexiSessionResult> {
  if (env().NEXI_MODE === 'mock') {
    const payId = `mock_${randomUUID()}`
    return {
      payId,
      transId: input.transId,
      redirectUrl: `/pagamento/mock?payId=${encodeURIComponent(payId)}`,
      raw: JSON.stringify({ mock: true, payId }),
    }
  }

  assertLiveNexiReady()

  const body = {
    transId: input.transId,
    amount: { value: input.amountCents, currency: 'EUR' },
    language: 'it',
    captureMethod: { type: 'AUTOMATIC' },
    paymentMethods: { integrationType: 'HOSTED' },
    urls: {
      return: input.returnUrl,
      cancel: input.cancelUrl,
      webhook: input.webhookUrl,
    },
    order: {
      merchantReference: input.merchantReference,
      description: input.description,
      items: input.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPriceCents,
        totalPrice: item.totalCents,
        currency: 'EUR',
      })),
    },
    customerInfo: {
      email: input.customer.email,
      firstName: input.customer.firstName,
      lastName: input.customer.lastName,
      customerType: input.customer.customerType,
      ...(input.customer.companyName ? { companyName: input.customer.companyName } : {}),
      ...(input.customer.companyVatId ? { companyVatId: input.customer.companyVatId } : {}),
    },
    ...(input.metadata ? { metadata: input.metadata } : {}),
  }

  let response: Response
  try {
    response = await fetchWithTimeout(apiUrl(env().NEXI_API_PATH), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Idempotency-Key': input.idempotencyKey,
        ...authHeaders(),
      },
      body: JSON.stringify(body),
    })
  } catch (error) {
    console.error('[nexi] creazione sessione fallita', error)
    throw new AppError(
      'NEXI_UNAVAILABLE',
      'Il servizio di pagamento non è raggiungibile. Riprova tra qualche minuto.',
      502,
    )
  }

  const raw = await response.text()
  const data = parseJson(raw)
  if (!response.ok) {
    const message =
      typeof data.message === 'string'
        ? data.message
        : typeof data.errorDescription === 'string'
          ? data.errorDescription
          : `Errore ${response.status}`
    console.error(`[nexi] creazione sessione rifiutata: ${response.status} ${message}`)
    throw new AppError(
      'NEXI_ERROR',
      'Non è stato possibile avviare il pagamento. Riprova o contatta Giuliano.',
      502,
    )
  }

  const payId = typeof data.payId === 'string' ? data.payId : undefined
  const redirectUrl = getRedirectUrl(data)
  if (!payId || !redirectUrl) {
    console.error('[nexi] risposta senza payId o redirect URL')
    throw new AppError('NEXI_ERROR', 'Risposta del pagamento non valida.', 502)
  }

  return { payId, transId: input.transId, redirectUrl, raw }
}

export async function getNexiPaymentDetails(payId: string): Promise<NexiPaymentDetails | null> {
  if (env().NEXI_MODE === 'mock') return null
  if (liveConfigProblems().length > 0) {
    console.error('[nexi] configurazione live incompleta: verifica pagamento saltata.')
    return null
  }
  let response: Response
  try {
    response = await fetchWithTimeout(
      apiUrl(`${apiBasePath()}/payments/${encodeURIComponent(payId)}`),
      {
        method: 'GET',
        headers: { Accept: 'application/json', ...authHeaders() },
      },
    )
  } catch (error) {
    console.error('[nexi] lettura pagamento fallita', error)
    return null
  }
  if (!response.ok) return null
  const data = parseJson(await response.text())
  const amount = data.amount as Record<string, unknown> | undefined
  return {
    payId,
    transId: typeof data.transId === 'string' ? data.transId : '',
    status: typeof data.status === 'string' ? data.status : '',
    responseCode: typeof data.responseCode === 'string' ? data.responseCode : '',
    responseDescription:
      typeof data.responseDescription === 'string' ? data.responseDescription : undefined,
    amountCents: typeof amount?.value === 'number' ? amount.value : Number(amount?.value ?? 0),
    currency: typeof amount?.currency === 'string' ? amount.currency : 'EUR',
  }
}

export type WebhookVerification =
  | { mode: 'enhanced'; valid: true }
  | { mode: 'basic'; valid: true }
  | { mode: 'enhanced'; valid: false; reason: string }

/**
 * Verifica la firma del webhook Nexi Paygate (Enhanced). Se gli header di firma
 * non sono presenti, il webhook è in modalità Basic: in quel caso il chiamante
 * deve riconciliare lo stato tramite l'API autenticata prima di aggiornare.
 */
export function verifyNexiWebhook(rawBody: string, headers: Headers): WebhookVerification {
  const version = headers.get('x-paygate-signature-version')
  const timestamp = headers.get('x-paygate-timestamp')
  const signature = headers.get('x-paygate-signature')

  if (!version && !timestamp && !signature) return { mode: 'basic', valid: true }
  if (version !== 'v1' || !timestamp || !signature) {
    return { mode: 'enhanced', valid: false, reason: 'Header di firma incompleti.' }
  }
  const secret = env().NEXI_WEBHOOK_SECRET
  if (!secret || isPlaceholderValue(secret)) {
    return { mode: 'enhanced', valid: false, reason: 'Webhook secret non configurato.' }
  }
  const timestampSeconds = Number(timestamp)
  if (!Number.isFinite(timestampSeconds)) {
    return { mode: 'enhanced', valid: false, reason: 'Timestamp non valido.' }
  }
  if (Math.abs(Date.now() / 1000 - timestampSeconds) > 300) {
    return { mode: 'enhanced', valid: false, reason: 'Timestamp troppo vecchio.' }
  }
  const expected = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')
  const provided = signature.startsWith('v1=') ? signature.slice(3) : signature
  const expectedBuffer = Buffer.from(expected, 'utf8')
  const providedBuffer = Buffer.from(provided, 'utf8')
  if (
    expectedBuffer.length !== providedBuffer.length ||
    !timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    return { mode: 'enhanced', valid: false, reason: 'Firma non valida.' }
  }
  return { mode: 'enhanced', valid: true }
}

export function isSuccessfulNexiStatus(status: string, responseCode: string): boolean {
  const normalized = status.toUpperCase()
  if (normalized === 'OK' || normalized === 'EXECUTED' || normalized === 'AUTHORIZED') return true
  return responseCode === '00000000' || responseCode.startsWith('000')
}
