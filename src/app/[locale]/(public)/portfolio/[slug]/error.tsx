'use client'

export default function PortfolioError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <section className="min-h-dvh flex flex-col items-center justify-center text-center p-6">
      <h2 className="text-2xl font-bold">Qualcosa è andato storto</h2>
      <p className="mt-2 text-muted-foreground">{error.message}</p>
      <button
        onClick={() => reset()}
        className="mt-6 inline-flex items-center gap-2 rounded-lg border bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
      >
        Riprova
      </button>
    </section>
  )
}
