'use client'

import { useToast } from '@/components/ui/use-toast'

export function useToastActions() {
  const { toast } = useToast()

  function success(message: string, action?: { label: string; onClick: () => void }) {
    toast({
      title: 'Operazione completata con successo',
      description: message,
      variant: 'success',
      action: action ? { label: action.label, onClick: action.onClick } : undefined,
    })
  }

  function error(message: string, title = 'Si è verificato un errore') {
    toast({
      title,
      description: message,
      variant: 'destructive',
    })
  }

  function warning(message: string) {
    toast({
      title: 'Avvertenza',
      description: message,
      variant: 'warning',
    })
  }

  return { success, error, warning }
}
