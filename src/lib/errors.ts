export type FieldErrors = Record<string, string[]>

export class AppError extends Error {
  readonly code: string
  readonly status: number
  readonly fields?: FieldErrors

  constructor(code: string, message: string, status = 400, fields?: FieldErrors) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.status = status
    this.fields = fields
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError
}

export const errors = {
  unauthorized: () => new AppError('UNAUTHORIZED', 'È necessario accedere per proseguire.', 401),
  forbidden: (message = 'Non si dispone delle autorizzazioni necessarie per questa operazione.') =>
    new AppError('FORBIDDEN', message, 403),
  notFound: (message = 'La risorsa richiesta non è stata trovata.') =>
    new AppError('NOT_FOUND', message, 404),
  conflict: (message: string) => new AppError('CONFLICT', message, 409),
  invalid: (message: string, fields?: FieldErrors) =>
    new AppError('VALIDATION_ERROR', message, 422, fields),
  tooMany: (message = 'Numero eccessivo di richieste. Si prega di riprovare tra qualche minuto.') =>
    new AppError('RATE_LIMITED', message, 429),
}
