import { WideContainer as Container } from '@/components/site/wide-container'
import { cn } from '@/lib/cn'

export function PageHero({
  breadcrumb,
  eyebrow,
  title,
  description,
  children,
  aside,
  align = 'left',
  className,
}: {
  breadcrumb?: React.ReactNode
  eyebrow?: string
  title: string
  description?: string
  children?: React.ReactNode
  aside?: React.ReactNode
  align?: 'left' | 'center'
  className?: string
}) {
  return (
    <section className={cn('relative isolate overflow-hidden border-b', className)}>
      <div className="hero-glow absolute inset-0 -z-10" aria-hidden />
      <div className="surface-grid absolute inset-0 -z-10 opacity-50" aria-hidden />
      <Container className="relative py-14 sm:py-16 lg:py-20">
        <div
          className={cn(
            'grid gap-10',
            aside && 'lg:grid-cols-[1.1fr_0.9fr] lg:items-end',
            align === 'center' && 'mx-auto max-w-3xl text-center',
          )}
        >
          <div className={cn('min-w-0 max-w-3xl space-y-5', align === 'center' && 'mx-auto')}>
            {breadcrumb}
            {eyebrow && (
              <p className={cn('eyebrow', align === 'center' && 'justify-center')}>{eyebrow}</p>
            )}
            <h1 className="text-balance text-[clamp(2.4rem,4.8vw,4rem)]">{title}</h1>
            {description && (
              <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
                {description}
              </p>
            )}
            {children && <div className="flex flex-wrap items-center gap-3 pt-1">{children}</div>}
          </div>
          {aside && <div className="relative min-w-0">{aside}</div>}
        </div>
      </Container>
    </section>
  )
}
