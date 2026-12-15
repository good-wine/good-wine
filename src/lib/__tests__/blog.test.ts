import { describe, expect, it } from 'vitest'
import { formatPostDate, getAllPosts, getPost } from '../blog'

describe('blog locale', () => {
  it('espone gli stessi slug in italiano e in inglese', () => {
    const italian = getAllPosts('it')
      .map((post) => post.slug)
      .sort()
    const english = getAllPosts('en')
      .map((post) => post.slug)
      .sort()

    expect(italian.length).toBeGreaterThan(0)
    expect(english).toEqual(italian)
  })

  it('serve contenuti tradotti per la locale inglese', () => {
    const italian = getPost('come-scelgo-lo-stack', 'it')
    const english = getPost('come-scelgo-lo-stack', 'en')

    expect(italian?.title).toBe('Come scelgo lo stack per un progetto web')
    expect(english?.title).toBe('How I choose the stack for a web project')
    expect(english?.contentHtml).toContain('The criteria that really matter')
  })

  it('formatta le date nella locale richiesta', () => {
    expect(formatPostDate('2026-11-10', 'it')).toContain('novembre')
    expect(formatPostDate('2026-11-10', 'en')).toContain('November')
  })
})
