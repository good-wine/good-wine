import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')

export type BlogPost = {
  slug: string
  title: string
  excerpt: string
  date: string
  tags: string[]
  readingMinutes: number
  contentHtml: string
}

type Frontmatter = {
  title?: string
  excerpt?: string
  date?: string
  tags?: string[]
  draft?: boolean
}

function readingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 220))
}

export function sanitizeMarkdownHtml(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
    ]),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      a: ['href', 'name', 'target', 'rel'],
      th: ['align'],
      td: ['align'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
  })
}

function readPost(fileName: string): BlogPost | null {
  const raw = fs.readFileSync(path.join(BLOG_DIR, fileName), 'utf8')
  const { data, content } = matter(raw)
  const front = data as Frontmatter
  if (!front.title || !front.excerpt || !front.date || front.draft) return null
  const slug = fileName.replace(/\.md$/, '')
  return {
    slug,
    title: front.title,
    excerpt: front.excerpt,
    date: front.date,
    tags: Array.isArray(front.tags) ? front.tags : [],
    readingMinutes: readingMinutes(content),
    contentHtml: sanitizeMarkdownHtml(marked.parse(content, { async: false }) as string),
  }
}

let cache: BlogPost[] | null = null

export function getAllPosts(): BlogPost[] {
  if (cache) return cache
  if (!fs.existsSync(BLOG_DIR)) return []
  cache = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith('.md'))
    .map(readPost)
    .filter((post): post is BlogPost => Boolean(post))
    .sort((a, b) => b.date.localeCompare(a.date))
  return cache
}

export function getPost(slug: string): BlogPost | null {
  return getAllPosts().find((post) => post.slug === slug) ?? null
}

export function formatPostDate(date: string, locale: 'it' | 'en' = 'it'): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Rome',
  }).format(new Date(`${date}T12:00:00Z`))
}
