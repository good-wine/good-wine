import { describe, expect, it } from 'vitest'
import { getSeasonalEffect } from './seasonal-effects'

function localDate(year: number, month: number, day: number) {
  return new Date(year, month - 1, day, 12)
}

describe('getSeasonalEffect', () => {
  it.each([
    [2026, 12, 23, null],
    [2026, 12, 24, 'christmas'],
    [2026, 12, 25, 'christmas'],
    [2026, 12, 26, null],
    [2026, 12, 31, 'new-year'],
    [2027, 1, 1, 'new-year'],
    [2027, 1, 2, null],
  ] as const)('returns the effect for %i-%i-%i', (year, month, day, expected) => {
    expect(getSeasonalEffect(localDate(year, month, day))).toBe(expected)
  })
})
