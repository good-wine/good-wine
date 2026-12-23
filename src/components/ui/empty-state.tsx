import { cn } from '@/lib/cn'
import { Button, Card, CardContent } from '@buonvino/react'
import Link from 'next/link'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <Card
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 sm:py-16 border-border/80 bg-card/80',
        className,
      )}
    >
      <CardContent className="p-0">
        {icon && (
          <div className="mb-4 grid size-16 place-items-center rounded-full bg-muted/50 text-muted-foreground">
            {icon}
          </div>
        )}
        <h3 className="font-display text-lg font-bold">{title}</h3>
        {description && (
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {action && (
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            {action.href ? (
              <Link
                href={action.href}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {action.label}
              </Link>
            ) : (
              <Button
                onClick={action.onClick}
                variant="default"
                size="lg"
                className="touch-target min-w-44"
              >
                {action.label}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
