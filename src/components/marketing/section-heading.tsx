import { cn } from '@/lib/cn'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
  titleClassName,
}: {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
  className?: string
  titleClassName?: string
}) {
  return (
    <div
      className={cn('max-w-2xl space-y-3', align === 'center' && 'mx-auto text-center', className)}
    >
      {eyebrow && (
        <p className={cn('eyebrow', align === 'center' && 'justify-center')}>{eyebrow}</p>
      )}
      <h2 className={cn('text-balance', titleClassName)}>{title}</h2>
      {description && (
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{description}</p>
      )}
    </div>
  )
}
