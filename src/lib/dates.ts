const DEFAULT_TIME_ZONE = 'Europe/Rome'

function partsInTimeZone(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = formatter.formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0)
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour') === 24 ? 0 : get('hour'),
    minute: get('minute'),
    second: get('second'),
  }
}

export function timeZoneOffsetMs(date: Date, timeZone = DEFAULT_TIME_ZONE): number {
  const parts = partsInTimeZone(date, timeZone)
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  )
  return asUtc - date.getTime()
}

/**
 * Converte una data/ora "da calendario" (es. 2026-06-12 09:30) nel timestamp UTC
 * corretto per il fuso Europe/Rome, gestendo l'ora legale.
 */
export function zonedDateTimeToUtc(date: string, time: string, timeZone = DEFAULT_TIME_ZONE): Date {
  const [year = 0, month = 0, day = 0] = date.split('-').map(Number)
  const [hour = -1, minute = -1] = time.split(':').map(Number)
  if (
    !year ||
    !month ||
    !day ||
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    hour > 23 ||
    minute > 59
  ) {
    throw new Error('Data o ora non valida')
  }
  const localAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0)
  let timestamp = localAsUtc - timeZoneOffsetMs(new Date(localAsUtc), timeZone)
  timestamp = localAsUtc - timeZoneOffsetMs(new Date(timestamp), timeZone)
  const result = new Date(timestamp)
  const check = partsInTimeZone(result, timeZone)
  if (
    check.year !== year ||
    check.month !== month ||
    check.day !== day ||
    check.hour !== hour ||
    check.minute !== minute
  ) {
    throw new Error('Orario inesistente nel fuso orario selezionato')
  }
  return result
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000)
}

export function minutesBetween(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / 60_000)
}

export function isSameLocalDay(a: Date, b: Date, timeZone = DEFAULT_TIME_ZONE): boolean {
  const left = partsInTimeZone(a, timeZone)
  const right = partsInTimeZone(b, timeZone)
  return left.year === right.year && left.month === right.month && left.day === right.day
}

export function startOfLocalDay(date: Date, timeZone = DEFAULT_TIME_ZONE): Date {
  const parts = partsInTimeZone(date, timeZone)
  return zonedDateTimeToUtc(
    `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`,
    '00:00',
    timeZone,
  )
}

export function endOfLocalDay(date: Date, timeZone = DEFAULT_TIME_ZONE): Date {
  return addMinutes(startOfLocalDay(date, timeZone), 24 * 60)
}
