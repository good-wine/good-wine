'use client'

import { SkeletonCard } from '@/components/ui/skeleton'
import { useT } from '@/i18n/TProvider'

export default function BookingsLoading() {
  const { t } = useT()
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">{t('dashboard', 'eyebrow')}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            {t('dashboard', 'bookings-title')}
          </h1>
        </div>
      </header>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <SkeletonCard
            key={i}
            className="rounded-xl border border-border bg-background p-5 sm:p-6"
          />
        ))}
      </div>
    </div>
  )
}
