'use client'

import { Button } from '@buonvino/react'
import { RefreshCw } from 'lucide-react'

export default function BookingsError({ reset }: { reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive mb-4">
        <RefreshCw className="size-6" aria-hidden />
      </div>
      <h2 className="font-display text-xl font-bold mb-2">Si è verificato un errore</h2>
      <p className="max-w-sm text-sm text-muted-foreground mb-6">
        Non siamo riusciti a caricare le tue prenotazioni. Riprova più tardi.
      </p>
      <Button onClick={() => reset()}>
        <RefreshCw className="size-4 mr-2" aria-hidden />
        Ricarica
      </Button>
    </div>
  )
}
