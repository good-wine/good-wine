import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export function WideContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="container" className={cn('container-responsive', className)} {...props} />
}
