import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOGO_PATHS, LOGO_VIEWBOX } from '@/lib/logo'
import { site } from '@/config/site'

function readPublic(name: string) {
  return readFileSync(path.join(process.cwd(), 'public', name), 'utf8')
}

describe('logo', () => {
  it('mantiene allineati SVG pubblico, icona e geometria React', () => {
    const logo = readPublic('logo.svg')
    const icon = readPublic('icon.svg')

    for (const pathData of Object.values(LOGO_PATHS)) {
      expect(logo).toContain(pathData)
      expect(icon).toContain(pathData)
    }

    expect(logo).toContain('viewBox="0 0 512 512"')
    expect(logo).toContain('prefers-color-scheme:dark')
    expect(icon).toContain('viewBox="0 0 64 64"')
    expect(LOGO_VIEWBOX).toBe('48 85 416 342')
    expect(site.logo).toBe('/logo.svg')
  })
})
