import { ArrowUpRight, BookOpen } from 'lucide-react'
import { Badge, Button, Card, CardContent } from '@buonvino/react'
import { getBook } from '@/config/book'
import { getTranslations } from '@/i18n/getTranslations'
import type { Locale } from '@/i18n/routing'

export async function BookShowcase({ locale = 'it' }: { locale?: Locale }) {
  const book = getBook(locale)
  const t = await getTranslations({ locale, namespace: 'libro' })
  return (
    <Card className="relative overflow-hidden border-primary/20 bg-background/85 shadow-soft">
      <div className="surface-grid absolute inset-0 opacity-30" aria-hidden />
      <CardContent className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary">
              <BookOpen className="size-4" aria-hidden />
            </span>
            <Badge variant="outline">{t('badge', { year: book.year })}</Badge>
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {book.title}
            </h3>
            <p className="font-display text-base font-semibold text-primary sm:text-lg">
              {book.subtitle}
            </p>
            <p className="text-sm text-muted-foreground">
              {t('di-autore', { author: book.author })}
            </p>
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {book.description}
          </p>
          <div className="flex flex-wrap gap-2">
            {book.highlights.map((highlight) => (
              <Badge key={highlight} variant="secondary" className="font-medium">
                {highlight}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {book.format} · {book.publisher} · ISBN {book.isbn}
          </p>
        </div>

        <Button asChild size="lg" className="w-full sm:w-fit">
          <a href={book.url} target="_blank" rel="noreferrer noopener">
            {t('scheda-acquisto')}
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}
