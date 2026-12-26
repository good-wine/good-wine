import { cn } from '@/lib/cn'
import { LOGO_PATHS, LOGO_VIEWBOX } from '@/lib/logo'

type LogoMarkTone = 'auto' | 'on-dark' | 'on-primary'

/**
 * Marchio del sito in SVG inline: i colori arrivano dai token del design
 * system (`@buonvino/tokens`) tramite `.logo-mark` e seguono il tema
 * chiaro/scuro senza richieste extra.
 */
export function LogoMark({
  className,
  title,
  tone = 'auto',
}: {
  className?: string
  title?: string
  /** Forza la variante per superfici che non seguono il tema pagina. */
  tone?: LogoMarkTone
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
export function LogoBadge({ className, title }: { className?: string; title?: string }) {
  return (
    <span className={cn('logo-badge', className)}>
      <LogoMark tone="on-dark" title={title} />
    </span>
  )
}
