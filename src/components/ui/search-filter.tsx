'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'

interface SearchFilterProps<T> {
  items: T[]
  label: (item: T) => string
  value: (item: T) => string | number
  placeholder?: string
  onSelect?: (item: T) => void
  className?: string
}

export function SearchFilter<T>({
  items,
  label,
  value,
  placeholder,
  onSelect,
  className,
}: SearchFilterProps<T>) {
  const { t } = useT()
  const resolvedPlaceholder = placeholder ?? t('common', 'cerca')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 8)
    return items.filter((item) => label(item).toLowerCase().includes(q))
  }, [query, items, label])

  const handleSelect = useCallback(
    (item: T) => {
      setQuery('')
      setOpen(false)
      inputRef.current?.blur()
      onSelect?.(item)
    },
    [onSelect],
  )

  return (
    <div className={cn('relative w-full', className)}>
      <div className="flex items-center gap-2">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          placeholder={resolvedPlaceholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            // Keep open briefly to allow click
            setTimeout(() => setOpen(false), 150)
          }}
          className={cn(
            'w-full min-h-11 pl-9 pr-8 rounded-lg border border-input bg-input-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none',
            'transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setOpen(false)
            }}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t('common', 'cancella-ricerca')}
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      {open && filtered.length > 0 && (
        <div className="z-50 mt-1 w-full rounded-lg border border-border bg-background shadow-lg">
          <ul className="py-1 text-sm">
            {filtered.map((item) => {
              const itemValue = value(item)
              return (
                <li key={String(itemValue)}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:bg-accent focus-visible:text-accent-foreground"
                  >
                    {label(item)}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
