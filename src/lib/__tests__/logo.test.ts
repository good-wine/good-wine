import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LogoBadge, LogoMark } from '@/components/site/logo'
import { LOGO_PATHS, LOGO_VIEWBOX } from '@/lib/logo'
import { site } from '@/config/site'

function readProjectFile(...segments: string[]) {
  return readFileSync(path.join(process.cwd(), ...segments), 'utf8')
}

function readProjectBinary(...segments: string[]) {
  return readFileSync(path.join(process.cwd(), ...segments))
}

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

function parsePng(buffer: Buffer) {
  expect(buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)).toBe(true)
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  }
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
    const favicon = readProjectFile('public', 'favicon.svg')
    const css = readProjectFile('src', 'app', 'globals.css')

    for (const pathData of Object.values(LOGO_PATHS)) {
      expect(logo).toContain(pathData)
      expect(icon).toContain(pathData)
      expect(favicon).toContain(pathData)
    }

    expect(favicon).toContain('viewBox="42.7 42.7 426.6 426.6"')
    expect(favicon).toContain(`.l{fill:${colors.light.primary}}`)
    expect(favicon).toContain(`.a{fill:${colors.light.accent}}`)
    expect(favicon).toContain(`.h{fill:${colors.light.highlight}}`)
    expect(favicon).toContain('prefers-color-scheme:dark')
    expect(favicon).toContain(`.l{fill:${colors.dark.primary}}`)
    expect(favicon).toContain(`.h{fill:${colors.dark.highlight}}`)
    expect(favicon).not.toContain('<rect')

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

    expect(css).toMatch(
      /\.logo-mark\s*\{[^}]*--logo-mark-height:\s*clamp\([^;]+;[^}]*height:\s*var\(--logo-mark-height\);/s,
    )
    expect(css).toContain('.logo-mark--sm')
    expect(css).toContain('.logo-mark--lg')
    expect(css).toMatch(/\.logo-badge\s*\{[^}]*--logo-badge-size:\s*clamp\(/s)
    for (const size of ['xs', 'sm', 'lg', 'xl']) {
      expect(css).toContain(`.logo-badge--${size}`)
    }

    expect(LOGO_VIEWBOX).toBe('48 85 416 342')
    expect(site.logo).toBe('/logo.svg')

    const seo = readProjectFile('src', 'lib', 'seo.ts')
    expect(seo).toContain("url: '/favicon.svg', type: 'image/svg+xml', sizes: 'any'")
    expect(seo).toContain("url: '/favicon.ico', type: 'image/x-icon'")
    expect(seo).not.toContain("url: '/icon.svg', type: 'image/svg+xml'")

    const sw = readProjectFile('public', 'sw.js')
    expect(sw).toContain("'/favicon.svg'")
  })

  it('espone varianti dimensionali fluide per marchio e badge', () => {
    const defaultMark = renderToStaticMarkup(createElement(LogoMark))
    expect(defaultMark).toContain('logo-mark')
    expect(defaultMark).not.toMatch(/logo-mark--(?:sm|lg)/)

    for (const size of ['sm', 'lg'] as const) {
      expect(renderToStaticMarkup(createElement(LogoMark, { size }))).toContain(
        `logo-mark--${size}`,
      )
    }

    const defaultBadge = renderToStaticMarkup(createElement(LogoBadge))
    expect(defaultBadge).toContain('logo-badge')
    expect(defaultBadge).not.toMatch(/logo-badge--(?:xs|sm|lg|xl)/)

    for (const size of ['xs', 'sm', 'lg', 'xl'] as const) {
      expect(renderToStaticMarkup(createElement(LogoBadge, { size }))).toContain(
        `logo-badge--${size}`,
      )
    }
  })

  it('serve SVG minificati, senza risorse esterne né contenuti attivi', () => {
    const svgs = [
      readProjectFile('public', 'logo.svg'),
      readProjectFile('public', 'icon.svg'),
      readProjectFile('public', 'favicon.svg'),
    ]

    for (const svg of svgs) {
      expect(Buffer.byteLength(svg)).toBeLessThan(1024)
      expect(svg.trimEnd()).not.toContain('\n')
      expect(svg).not.toMatch(/<script|<!DOCTYPE|<!ENTITY|javascript:/i)
      expect(svg).not.toMatch(/\son[a-z]+\s*=/i)
      expect(svg).not.toMatch(/(?:href|src)=["']https?:|url\(["']?https?:/i)
    }
  })

  it('allinea le icone PWA e il favicon ai file ottimizzati', () => {
    const manifest = JSON.parse(readProjectFile('public', 'manifest.json')) as {
      icons: Array<{ src: string; sizes: string; type: string; purpose: string }>
    }

    expect(manifest.icons.map((icon) => icon.purpose)).toContain('any')
    expect(manifest.icons.map((icon) => icon.purpose)).toContain('maskable')

    for (const icon of manifest.icons) {
      const file = icon.src.replace(/^\//, '')
      if (icon.type === 'image/svg+xml') {
        expect(readProjectFile('public', file)).toContain('viewBox="0 0 64 64"')
        continue
      }

      const [width, height] = icon.sizes.split('x').map(Number)
      expect(parsePng(readProjectBinary('public', file))).toEqual({ width, height })
    }

    expect(parsePng(readProjectBinary('public', 'icons', 'apple-touch-icon.png'))).toEqual({
      width: 180,
      height: 180,
    })

    const ico = readProjectBinary('public', 'favicon.ico')
    expect(ico.readUInt16LE(0)).toBe(0)
    expect(ico.readUInt16LE(2)).toBe(1)
    expect(ico.length).toBeLessThan(4096)

    const count = ico.readUInt16LE(4)
    expect(count).toBe(3)

    const sizes: number[] = []
    for (let index = 0; index < count; index++) {
      const entry = 6 + index * 16
      const width = ico.readUInt8(entry)
      const height = ico.readUInt8(entry + 1)
      const bytes = ico.readUInt32LE(entry + 8)
      const offset = ico.readUInt32LE(entry + 12)

      expect(bytes).toBeGreaterThan(0)
      expect(offset + bytes).toBeLessThanOrEqual(ico.length)
      expect(parsePng(ico.subarray(offset, offset + bytes))).toEqual({ width, height })
      sizes.push(width)
    }
    expect(sizes).toEqual([16, 32, 48])
  })
})
