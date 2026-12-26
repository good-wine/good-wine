import { cn } from '@/lib/cn'
import { LOGO_PATHS, LOGO_VIEWBOX } from '@/lib/logo'

type LogoMarkTone = 'auto' | 'on-dark' | 'on-primary'
type LogoMarkSize = 'sm' | 'md' | 'lg'
type LogoBadgeSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const markSizeClass: Record<LogoMarkSize, string | undefined> = {
  sm: 'logo-mark--sm',
  md: undefined,
  lg: 'logo-mark--lg',
}

const badgeSizeClass: Record<LogoBadgeSize, string | undefined> = {
  xs: 'logo-badge--xs',
  sm: 'logo-badge--sm',
  md: undefined,
  lg: 'logo-badge--lg',
  xl: 'logo-badge--xl',
}

/**
 * Marchio del sito in SVG inline: i colori arrivano dai token del design
 * system (`@buonvino/tokens`) tramite `.logo-mark` e seguono il tema
 * chiaro/scuro senza richieste extra.
 */
export function LogoMark({
  className,
  title,
  tone = 'auto',
  size = 'md',
}: {
  className?: string
  title?: string
  /** Forza la variante per superfici che non seguono il tema pagina. */
  tone?: LogoMarkTone
  /** Dimensione fluida: cresce con viewport e scala tipografica del design system. */
  size?: LogoMarkSize
}) {
  const a11y = title
    ? ({ role: 'img', 'aria-label': title } as const)
    : ({ 'aria-hidden': true } as const)

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={LOGO_VIEWBOX}
      width="416"
      height="342"
      fill="none"
      focusable="false"
      className={cn(
        'logo-mark',
        markSizeClass[size],
        tone === 'on-dark' && 'logo-mark--on-dark',
        tone === 'on-primary' && 'logo-mark--on-primary',
        className,
      )}
      {...a11y}
    >
      {title ? <title>{title}</title> : null}
      <path
        className="logo-mark__primary"
        fill="#6b2d3c"
        fillRule="evenodd"
        d={LOGO_PATHS.primary}
      />
      <path className="logo-mark__accent" fill="#c9748c" fillRule="evenodd" d={LOGO_PATHS.accent} />
      <path
        className="logo-mark__highlight"
        fill="#d4af37"
        fillRule="evenodd"
        d={LOGO_PATHS.highlight}
      />
    </svg>
  )
}

/**
 * Variante "app icon" del marchio per avatar e badge: piastrella merlot
 * scuro del design system con il marchio in versione chiara, coerente
 * sia in tema chiaro sia scuro.
 */
export function LogoBadge({
  className,
  title,
  size = 'md',
}: {
  className?: string
  title?: string
  size?: LogoBadgeSize
}) {
  return (
    <span className={cn('logo-badge', badgeSizeClass[size], className)}>
      <LogoMark tone="on-dark" title={title} />
    </span>
  )
}
