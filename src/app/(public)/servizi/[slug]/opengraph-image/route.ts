import { getService } from '@/config/catalog'
import { site } from '@/config/site'

const escapeSvg = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const generateSvg = (
  name: string,
  kind: string,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6b2d3c" />
      <stop offset="100%" stop-color="#2a1219" />
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)" />
  <circle cx="1100" cy="-100" r="200" fill="color-mix(in oklab, #6b2d3c 30%, transparent)" />
  <text x="120" y="320" font-family="serif" font-size="56" font-weight="700" fill="#ffffff" letter-spacing="-0.02em">${escapeSvg(name)}</text>
  <text x="120" y="390" font-family="sans-serif" font-size="24" fill="color-mix(in oklab, #ffffff 70%)">${escapeSvg(kind)} · ${site.name}</text>
  <text x="120" y="580" font-family="sans-serif" font-size="18" fill="color-mix(in oklab, #ffffff 50%)">${site.domain}</text>
</svg>`

export async function GET(request: Request) {
  const { pathname } = new URL(request.url)
  const slug = pathname.split('/').filter(Boolean).at(-2)

  if (!slug) {
    return new Response('Not found', { status: 404 })
  }

  const service = getService(slug)
  if (!service) {
    return new Response('Not found', { status: 404 })
  }

  const svg = generateSvg(service.name, service.kind)

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=31536000, immutable',
    },
  })
}
