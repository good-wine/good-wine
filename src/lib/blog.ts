import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'

type BlogLocale = 'it' | 'en'

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog')

function blogDir(locale: BlogLocale): string {
  return locale === 'en' ? path.join(BLOG_DIR, 'en') : BLOG_DIR
}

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

function readPost(directory: string, fileName: string): BlogPost | null {
  const raw = fs.readFileSync(path.join(directory, fileName), 'utf8')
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

const caches = new Map<BlogLocale, BlogPost[]>()

export function getAllPosts(locale: BlogLocale = 'it'): BlogPost[] {
  const cached = caches.get(locale)
  if (cached) return cached
  const directory = blogDir(locale)
  if (!fs.existsSync(directory)) {
    caches.set(locale, [])
    return []
  }
  const posts = fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.md'))
    .map((file) => readPost(directory, file))
    .filter((post): post is BlogPost => Boolean(post))
    .sort((a, b) => b.date.localeCompare(a.date))
  caches.set(locale, posts)
  return posts
}

export function getPost(slug: string, locale: BlogLocale = 'it'): BlogPost | null {
  return getAllPosts(locale).find((post) => post.slug === slug) ?? null
}

export function formatPostDate(date: string, locale: BlogLocale = 'it'): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Rome',
  }).format(new Date(`${date}T12:00:00Z`))
}
