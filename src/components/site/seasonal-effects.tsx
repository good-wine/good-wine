'use client'

import { useEffect, useState } from 'react'
import { getSeasonalEffect, type SeasonalEffect } from '@/lib/seasonal-effects'

export function SeasonalEffects() {
  const [effect, setEffect] = useState<SeasonalEffect | null>(null)

  useEffect(() => {
    let midnightTimer: number

    function updateEffect() {
      const now = new Date()
      setEffect(getSeasonalEffect(now))

      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      midnightTimer = window.setTimeout(updateEffect, nextMidnight.getTime() - now.getTime())
    }

    updateEffect()
    return () => window.clearTimeout(midnightTimer)
  }, [])

  if (!effect) return null

  return (
    <div
      aria-hidden="true"
      className={`seasonal-effects seasonal-effects--${effect}`}
      data-seasonal-effect={effect}
    >
      {effect === 'new-year' && (
        <>
          <span className="seasonal-effects__firework" />
          <span className="seasonal-effects__firework" />
          <span className="seasonal-effects__firework" />
        </>
      )}
    </div>
  )
}
