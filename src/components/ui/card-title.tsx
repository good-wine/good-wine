import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type HeadingLevel = 2 | 3 | 4

/**
 * Titolo per le card. Il componente del design system rende sempre un `h4`,
 * che su molte pagine salta i livelli di heading (h2 -> h4). Qui il livello è
 * esplicito e resta allineato alla gerarchia semantica della pagina.
 */
export function CardTitle({
  level = 3,
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { level?: HeadingLevel }) {
  const Tag = `h${level}` as 'h2' | 'h3' | 'h4'
  return <Tag data-slot="card-title" className={cn('leading-none', className)} {...props} />
}
