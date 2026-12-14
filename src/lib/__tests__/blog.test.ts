import { describe, expect, it } from 'vitest'
import { sanitizeMarkdownHtml } from '../blog'

describe('blog HTML sanitization', () => {
  it('preserves article markup and removes executable HTML', () => {
    const html =
      '<h2>Titolo</h2><p>Testo</p><script>alert("xss")</script><img src="javascript:alert(1)" onerror="alert(1)">'

    const sanitized = sanitizeMarkdownHtml(html)

    expect(sanitized).toContain('<h2>Titolo</h2>')
    expect(sanitized).toContain('<p>Testo</p>')
    expect(sanitized).not.toContain('<script')
    expect(sanitized).not.toContain('javascript:')
    expect(sanitized).not.toContain('onerror')
  })

  it('allows safe links and article tables', () => {
    const sanitized = sanitizeMarkdownHtml(
      '<a href="https://example.com" target="_blank" rel="noopener">Link</a><table><tr><th>T</th><td>D</td></tr></table>',
    )

    expect(sanitized).toContain('href="https://example.com"')
    expect(sanitized).toContain('<table>')
  })
})
