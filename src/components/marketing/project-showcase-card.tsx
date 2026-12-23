'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Badge, Card, CardContent, CardHeader } from '@buonvino/react'
import { cn } from '@/lib/cn'
import type { Project } from '@/config/projects'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

const accentClass: Record<Project['accent'], string> = {
  burgundy: 'bg-[#321722]',
  gold: 'bg-[#3c2f16]',
  rose: 'bg-[#3a2027]',
  merlot: 'bg-[#26131b]',
}

export function ProjectShowcaseCard({ project }: { project: Project }) {
  const { locale, t } = useT()

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden border-border/70 bg-card transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover">
      <Link
        href={localizedPath(locale, `/portfolio/${project.slug}`)}
        className="flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div
          className={cn(
            'relative aspect-[16/10] overflow-hidden p-5 text-white sm:p-7',
            accentClass[project.accent],
          )}
        >
          <div className="absolute inset-y-0 left-[62%] w-px bg-white/10" aria-hidden />
          <div
            className="absolute -right-14 -top-16 size-64 rounded-full border border-white/10"
            aria-hidden
          />
          <div
            className="absolute -right-6 -top-8 size-40 rounded-full border border-white/10"
            aria-hidden
          />
          <div className="absolute bottom-0 left-0 h-px w-2/3 bg-white/10" aria-hidden />

          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[10px] font-medium tracking-[0.12em] text-white/70 uppercase">
                {project.eyebrow}
              </span>
              <span className="grid size-9 place-items-center rounded-full border border-white/30 text-white transition-colors group-hover:bg-white group-hover:text-primary">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </div>

            <div className="max-w-[26rem]">
              <div>
                <p className="font-mono text-[10px] leading-relaxed text-white/60">
                  {project.typeLabel} · {project.role}
                </p>
                <h3 className="mt-3 font-display text-2xl leading-tight font-semibold tracking-[-0.04em] text-white text-balance sm:text-3xl">
                  {project.title}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <CardHeader className="flex-1 gap-2 pb-4">
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {project.summary}
          </p>
        </CardHeader>

        <CardContent className="mt-auto space-y-4 border-t border-border/70 pt-4">
          <p className="font-mono text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            {t('portfolio', 'tecnologie-e-ambiti')}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {project.stack.slice(0, 4).map((tech) => (
              <Badge
                key={tech}
                variant="outline"
                className="h-6 border-border/80 px-2 text-[10px] font-medium"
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
                <span key={highlight} className="text-xs leading-relaxed text-muted-foreground">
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
