'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Badge, Card, CardContent, CardHeader } from '@buonvino/react'
import { cn } from '@/lib/cn'
import type { Project } from '@/config/projects'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

const accentClass: Record<Project['accent'], string> = {
  burgundy: 'from-[#7A3446] via-[#4A1E2F] to-[#241017]',
  gold: 'from-[#8A6A1F] via-[#5C4415] to-[#241B08]',
  rose: 'from-[#A25A6B] via-[#6B2D3C] to-[#2A1219]',
  merlot: 'from-[#5A2438] via-[#33121F] to-[#17080D]',
}

const glowClass: Record<Project['accent'], string> = {
  burgundy: 'bg-[#E6A1B5]/30',
  gold: 'bg-[#E6C96B]/25',
  rose: 'bg-[#F0B8C6]/25',
  merlot: 'bg-[#C9748C]/25',
}

export function ProjectShowcaseCard({ project }: { project: Project }) {
  const { locale, t } = useT()

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden border-border/80 glass-panel fade-in-up hover-lift hover:shadow-card-hover transition-all duration-500">
      <Link
        href={localizedPath(locale, `/portfolio/${project.slug}`)}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div
          className={cn(
            'relative aspect-[16/10] overflow-hidden bg-gradient-to-br p-5 text-white',
            accentClass[project.accent],
          )}
        >
          <div
            className="absolute inset-0 opacity-15 [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:28px_28px]"
            aria-hidden
          />
          <div
            className={cn(
              'absolute -top-16 -right-16 size-56 rounded-full blur-3xl',
              glowClass[project.accent],
            )}
            aria-hidden
          />
          <div
            className="absolute -top-10 -right-10 size-40 rounded-full border border-white/15"
            aria-hidden
          />
          <div
            className="absolute -right-2 -bottom-16 size-52 rounded-full border border-white/10"
            aria-hidden
          />

          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-white/85 uppercase backdrop-blur">
                {project.eyebrow}
              </span>
              <span className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur transition-all duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-primary">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-display text-xl leading-tight font-bold tracking-tight text-white/95 sm:text-2xl">
                  {project.typeLabel}
                </p>
                <p className="mt-2 text-xs text-white/70">
                  {t('portfolio', 'ambito')}: {project.role}
                </p>
              </div>
              <span className="mb-1 hidden rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] text-white/80 backdrop-blur sm:inline-flex">
                {t('portfolio', 'fonte-pubblica')}
              </span>
            </div>
          </div>
        </div>

        <CardHeader className="flex-1 gap-2 pb-3">
          <h3 className="font-display text-lg leading-snug font-bold text-foreground group-hover:underline group-hover:decoration-primary/40 group-hover:underline-offset-4 sm:text-xl">
            {project.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {project.summary}
          </p>
        </CardHeader>

        <CardContent className="mt-auto space-y-4 border-t pt-4">
          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            {t('portfolio', 'tecnologie-e-ambiti')}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {project.stack.slice(0, 4).map((tech) => (
              <Badge
                key={tech}
                variant="outline"
                className="h-5 border-border/80 px-2 text-[10px] font-medium"
              >
                {tech}
              </Badge>
            ))}
            {project.stack.length > 4 && (
              <span className="text-[10px] text-muted-foreground">+{project.stack.length - 4}</span>
            )}
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {project.highlights.slice(0, 2).map((highlight) => (
                <span key={highlight} className="text-xs text-muted-foreground">
                  {highlight}
                </span>
              ))}
            </div>
            <span className="link-arrow shrink-0 text-xs">
              {t('portfolio', 'apri')}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
