const TIME_ZONE = 'Europe/Rome'

export function formatCurrency(cents: number, options: { decimals?: boolean } = {}): string {
  const decimals = options.decimals ?? cents % 100 !== 0
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(cents / 100)
}

export function formatDate(
  date: Date | string | number,
  style: 'short' | 'medium' | 'long' | 'full' = 'medium',
): string {
  const value = new Date(date)
  const presets: Record<typeof style, Intl.DateTimeFormatOptions> = {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: 'numeric', month: 'short', year: 'numeric' },
    long: { day: 'numeric', month: 'long', year: 'numeric' },
    full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  }
  return new Intl.DateTimeFormat('it-IT', { ...presets[style], timeZone: TIME_ZONE }).format(value)
}

export function formatTime(date: Date | string | number): string {
  return new Intl.DateTimeFormat('it-IT', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TIME_ZONE,
  }).format(new Date(date))
}

export function formatDateTime(date: Date | string | number): string {
  return `${formatDate(date, 'medium')}, ${formatTime(date)}`
}

export function formatDateKey(date: Date | string | number): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: TIME_ZONE,
  }).format(new Date(date))
}

export function formatMonthLabel(date: Date): string {
  return new Intl.DateTimeFormat('it-IT', {
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(date)
}

export function formatWeekday(date: Date | string | number): string {
  return new Intl.DateTimeFormat('it-IT', {
    weekday: 'long',
    timeZone: TIME_ZONE,
  }).format(new Date(date))
}

export function formatSlotRange(start: Date | string, end: Date | string): string {
  return `${formatWeekday(start)} ${formatDate(start, 'long')} · ${formatTime(start)}–${formatTime(end)}`
}

export function formatRelative(date: Date | string): string {
  const target = new Date(date).getTime()
  const diff = target - Date.now()
  const formatter = new Intl.RelativeTimeFormat('it-IT', { numeric: 'auto' })
  const minutes = Math.round(diff / 60_000)
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 48) return formatter.format(hours, 'hour')
  return formatter.format(Math.round(hours / 24), 'day')
}

export function hoursUntil(date: Date | string): number {
  return (new Date(date).getTime() - Date.now()) / 3_600_000
}

export function vatBreakdown(totalCents: number, vatRate = 22) {
  const netCents = Math.round((totalCents / (100 + vatRate)) * 100)
  return { netCents, vatCents: totalCents - netCents, totalCents, vatRate }
}

export const bookingStatusLabels = {
  pending: 'In attesa di conferma',
  confirmed: 'Confermata',
  cancelled: 'Annullata',
  completed: 'Completata',
} as const

export const paymentStatusLabels = {
  not_required: 'Nessun pagamento online',
  pending: 'Pagamento in sospeso',
  paid: 'Pagato',
  failed: 'Pagamento non riuscito',
  refund_pending: 'Rimborso in lavorazione',
  refunded: 'Rimborsato',
} as const

export type BookingStatus = keyof typeof bookingStatusLabels
export type PaymentStatus = keyof typeof paymentStatusLabels

export function bookingStatusVariant(
  status: BookingStatus,
): 'success' | 'warning' | 'error' | 'info' | 'pending' | 'active' | 'inactive' {
  switch (status) {
    case 'confirmed':
      return 'success'
    case 'pending':
      return 'warning'
    case 'cancelled':
      return 'error'
    case 'completed':
      return 'info'
  }
}

export function paymentStatusVariant(
  status: PaymentStatus,
): 'success' | 'warning' | 'error' | 'info' | 'pending' | 'active' | 'inactive' {
  switch (status) {
    case 'paid':
      return 'success'
    case 'pending':
      return 'warning'
    case 'failed':
      return 'error'
    case 'refund_pending':
      return 'warning'
    case 'refunded':
      return 'info'
    default:
      return 'inactive'
  }
}

export function pluralize(count: number, singular: string, plural?: string): string {
  return count === 1 ? singular : (plural ?? `${singular}i`)
}
