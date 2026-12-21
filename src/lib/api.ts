import { ZodError, type ZodType } from 'zod'
import { assertBotId } from './botid'
import { AppError, errors, type FieldErrors } from './errors'
import { env } from './env'
import { getSessionUser, type SessionUser } from './auth/session'

export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  })
}

function requestOriginCandidates(request: Request): string[] {
  const candidates: string[] = []
  try {
    candidates.push(new URL(request.url).origin)
  } catch {
    // URL non valido: si usano solo gli header inoltrati.
  }
  const host =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    request.headers.get('host')?.trim()
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim()
  const protocol =
    forwardedProto ||
    (() => {
      try {
        return new URL(request.url).protocol.replace(':', '')
      } catch {
        return 'https'
      }
    })()
  if (host) candidates.push(`${protocol}://${host}`)
  return candidates
}

export function assertSameOrigin(request: Request): void {
  const method = request.method.toUpperCase()
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return

  const origin = request.headers.get('origin')
  const allowedOrigins = new Set([
    new URL(env().APP_URL).origin,
    ...requestOriginCandidates(request),
  ])

  if (!origin) {
    const fetchSite = request.headers.get('sec-fetch-site')
    if (fetchSite === 'same-origin' || fetchSite === 'none') return
    throw new AppError('CSRF', 'Richiesta non consentita.', 403)
  }

  let requestOrigin: string
  try {
    requestOrigin = new URL(origin).origin
  } catch {
    throw new AppError('CSRF', 'Origine della richiesta non valida.', 403)
  }

  if (!allowedOrigins.has(requestOrigin)) {
    throw new AppError('CSRF', 'Origine della richiesta non consentita.', 403)
  }
}

function zodFields(error: ZodError): FieldErrors {
  const fields: FieldErrors = {}
  for (const issue of error.issues) {
    const key = issue.path.map(String).join('.') || '_form'
    fields[key] = [...(fields[key] ?? []), issue.message]
  }
  return fields
}

export function errorResponse(error: unknown): Response {
  if (error instanceof ZodError) {
    return json(
      {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Controlla i campi evidenziati.',
          fields: zodFields(error),
        },
      },
      422,
    )
  }
  if (error instanceof AppError) {
    return json(
      {
        error: {
          code: error.code,
          message: error.message,
          ...(error.fields ? { fields: error.fields } : {}),
        },
      },
      error.status,
    )
  }
  console.error('[api] errore non gestito', error)
  return json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Si è verificato un errore. Riprova tra poco.',
      },
    },
    500,
  )
}

export async function handleApi(
  request: Request,
  handler: () => Promise<Response> | Response,
  options: { sameOrigin?: boolean } = {},
): Promise<Response> {
  try {
    if (options.sameOrigin !== false) assertSameOrigin(request)
    await assertBotId(request)
    return await handler()
  } catch (error) {
    return errorResponse(error)
  }
}

export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    throw errors.invalid('Il corpo della richiesta non è un JSON valido.')
  }
  return schema.parse(body)
}

export async function requireApiUser(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) throw errors.unauthorized()
  return user
}

export async function requireApiAdmin(): Promise<SessionUser> {
  const user = await requireApiUser()
  if (user.role !== 'admin') throw errors.forbidden()
  return user
}

export function userAgent(request: Request): string | null {
  return request.headers.get('user-agent')
}
