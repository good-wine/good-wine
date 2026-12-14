import { SkeletonCard } from '@/components/ui/skeleton'

export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold text-primary">Area personale</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">La tua panoramica</h1>
        <p className="mt-2 text-muted-foreground">Gestisci appuntamenti, richieste e pagamenti.</p>
      </header>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <SkeletonCard key={i} className="rounded-xl border border-border bg-background p-5" />
        ))}
      </section>

      <section className="rounded-xl border border-border bg-background p-5 sm:p-6">
        <div className="grid gap-3 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <SkeletonCard
              key={i}
              className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/20 p-3"
            />
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <section className="rounded-xl border border-border bg-background p-5 sm:p-6">
          <SkeletonCard className="rounded-xl border border-border bg-background p-5 sm:p-6" />
        </section>
        <section className="rounded-xl border border-border bg-background p-5 sm:p-6">
          <SkeletonCard className="rounded-xl border border-border bg-background p-5 sm:p-6" />
        </section>
      </div>
    </div>
  )
}
