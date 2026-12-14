import { getAllPosts, type BlogPost } from '@/lib/blog'
import { site } from '@/config/site'

const rssItem = (post: BlogPost) => `
  <item>
    <title><![CDATA[${post.title}]]></title>
    <link>${site.domain}/blog/${post.slug}</link>
    <guid>${site.domain}/blog/${post.slug}</guid>
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <description><![CDATA[${post.excerpt}]]></description>
    <author>${site.name} (${site.email})</author>
    ${post.tags.map((tag) => `<category>${tag}</category>`).join('')}
  </item>
`

export async function GET() {
  const posts = getAllPosts()
  const feed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${site.name}</title>
    <link>${site.domain}</link>
    <description>${site.description}</description>
    <language>it-IT</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <managingEditor>${site.email} (${site.name})</managingEditor>
    <webMaster>${site.email} (${site.name})</webMaster>
    <ttl>60</ttl>
    <image>
      <url>${site.domain}${site.ogImage}</url>
      <title>${site.name}</title>
      <link>${site.domain}</link>
    </image>
    ${posts.map(rssItem).join('')}
  </channel>
</rss>`

  return new Response(feed, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
