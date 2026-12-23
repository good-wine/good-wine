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
    <section className={cn('relative overflow-hidden border-b bg-muted/20', className)}>
      <Container className="relative py-8 sm:py-16 lg:py-20">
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
            <h1
              className={cn(
                'max-w-[18ch] text-balance text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.98] tracking-[-0.05em]',
                align === 'center' && 'mx-auto',
              )}
            >
              {title}
            </h1>
            {description && (
              <p
                className={cn(
                  'max-w-[60ch] text-lg leading-relaxed text-muted-foreground sm:text-xl',
                  align === 'center' && 'mx-auto',
                )}
              >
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
