'use client'

import { cn } from '@/lib/cn'

export function Skeleton({
  className,
  classNameVariant,
  delay,
  ...props
}: {
  className?: string
  classNameVariant?: string
  delay?: number
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        'animate-pulse rounded-md bg-muted',
        classNameVariant,
        className,
        'border-skeleton',
      )}
      style={{ ...(delay ? { animationDelay: `${delay}ms` } : undefined) }}
      {...props}
    />
  )
}

export function SkeletonCircle({
  className,
  size = 'h-32 w-32',
  ...props
}: {
  className?: string
  size?: string
} & React.HTMLAttributes<HTMLDivElement>) {
  return <Skeleton className={cn('rounded-full', size, className)} {...props} />
}

export function SkeletonText({
  lines = 3,
  className,
  ...props
}: {
  lines?: number
  className?: string
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex flex-col gap-3', className)} {...props}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn('h-4 w-full', index === lines - 1 ? 'w-[75%]' : 'w-full')}
        />
      ))}
    </div>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <Skeleton className={cn('flex h-full flex-col gap-4 px-6 py-4', className)}>
      <SkeletonCircle size="8rem" />
      <SkeletonText lines={3} />
    </Skeleton>
  )
}
