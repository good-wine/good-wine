import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOGO_PATHS, LOGO_VIEWBOX } from '@/lib/logo'
import { site } from '@/config/site'

function readProjectFile(...segments: string[]) {
  return readFileSync(path.join(process.cwd(), ...segments), 'utf8')
}

const colors = {
  light: {
    primary: '#6b2d3c',
    accent: '#c9748c',
    highlight: '#d4af37',
  },
  dark: {
    primary: '#e6a1b5',
    accent: '#c9748c',
    highlight: '#e6c96b',
  },
} as const

describe('logo', () => {
  it('mantiene allineati SVG pubblico, icona e geometria React', () => {
    const logo = readProjectFile('public', 'logo.svg')
    const icon = readProjectFile('public', 'icon.svg')
    const css = readProjectFile('src', 'app', 'globals.css')

    for (const pathData of Object.values(LOGO_PATHS)) {
      expect(logo).toContain(pathData)
      expect(icon).toContain(pathData)
    }

    expect(logo).toContain('viewBox="0 0 512 512"')
    expect(logo).toContain(`.l{fill:${colors.light.primary}}`)
    expect(logo).toContain(`.a{fill:${colors.light.accent}}`)
    expect(logo).toContain(`.h{fill:${colors.light.highlight}}`)
    expect(logo).toContain('prefers-color-scheme:dark')
    expect(logo).toContain(`.l{fill:${colors.dark.primary}}`)
    expect(logo).toContain(`.h{fill:${colors.dark.highlight}}`)

    expect(icon).toContain('viewBox="0 0 64 64"')
    expect(icon).toContain('fill="#2e1220"')
    expect(icon).toContain('fill="#faf7f2"')
    expect(icon).toContain(`fill="${colors.dark.primary}"`)
    expect(icon).toContain(`fill="${colors.dark.highlight}"`)

    expect(css).toContain('--logo-primary: var(--primary)')
    expect(css).toContain('--logo-accent: var(--wine-rose)')
    expect(css).toContain('--logo-highlight: var(--accent)')

    expect(LOGO_VIEWBOX).toBe('48 85 416 342')
    expect(site.logo).toBe('/logo.svg')
  })
})
