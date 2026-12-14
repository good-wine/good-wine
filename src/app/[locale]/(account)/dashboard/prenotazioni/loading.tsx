import { SkeletonCard } from '@/components/ui/skeleton'

export default function BookingsLoading() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-primary">Area personale</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Le tue prenotazioni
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
