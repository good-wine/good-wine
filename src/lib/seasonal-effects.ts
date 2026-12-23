export type SeasonalEffect = 'christmas' | 'new-year'

export function getSeasonalEffect(date: Date): SeasonalEffect | null {
  const year = date.getFullYear()
  const month = date.getMonth()
  const day = date.getDate()

  if (year === 2026 && month === 11 && (day === 24 || day === 25)) return 'christmas'
  if (
    (year === 2026 && month === 11 && day === 31) ||
    (year === 2027 && month === 0 && day === 1)
  ) {
    return 'new-year'
  }

  return null
}
