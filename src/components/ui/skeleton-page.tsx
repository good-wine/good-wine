'use client'

import { cn } from '@/lib/cn'
import { Skeleton, SkeletonCircle, SkeletonText } from './skeleton'

export function BookingSkeleton() {
  return (
    <div className="space-y-5 max-w-xl">
      <SkeletonCircle size="h-20 w-20" className="shrink-0" />
      <div className="space-y-3">
        <SkeletonText lines={2} />
        <Skeleton className="h-12 w-3/4" />
      </div>
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <div className="grid gap-6">
        <SkeletonCard className="lg:col-span-2" />
        <SkeletonCard />
      </div>
    </div>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('flex h-64 flex-col gap-4 px-6 py-4', className)}>
      <SkeletonCircle size="h-12 w-12" className="shrink-0" />
      <SkeletonText lines={3} />
    </div>
  )
}

export function BookingsSkeleton() {
  return (
    <ul className="space-y-4">
      {[1, 2, 3].map((i) => (
        <li
          key={i}
          className="rounded-xl border border-border bg-background p-5 sm:p-6 animate-pulse"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-5 w-3/4" />
            </div>
            <Skeleton className="h-8 w-20 shrink-0" />
          </div>
          <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ConversationListSkeleton() {
  return (
    <ul className="space-y-3">
      {[1, 2, 3].map((i) => (
        <li
          key={i}
          className="flex items-center gap-3 rounded-lg border border-border bg-background p-3 animate-pulse"
        >
          <SkeletonCircle size="h-8 w-8" className="shrink-0" />
          <div className="flex-1 space-y-1">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <Skeleton className="h-4 w-20 shrink-0" />
        </li>
      ))}
    </ul>
  )
}
