import { payloadClient } from '@/lib/payload'
import { getGlobals } from '@/lib/queries'
import { absoluteUrl, DEFAULT_SITE_NAME, RSS_PATH } from '@/lib/seo'

/** /hirek/feed.xml – RSS 2.0 csatorna a legutóbbi 30 megjelent hírrel. */
export const dynamic = 'force-dynamic'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export async function GET() {
  const payload = await payloadClient()
  const { settings } = await getGlobals()
  const name = settings.siteName || DEFAULT_SITE_NAME
  const res = await payload.find({
    collection: 'news',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    limit: 30,
    depth: 0,
    select: { title: true, slug: true, excerpt: true, publishedAt: true, updatedAt: true },
  })

  const items = res.docs
    .filter((n) => n.slug)
    .map((n) => {
      const url = absoluteUrl(`/hirek/${n.slug}`)
      const date = new Date(n.publishedAt || n.updatedAt).toUTCString()
      return [
        '    <item>',
        `      <title>${esc(n.title)}</title>`,
        `      <link>${esc(url)}</link>`,
        `      <guid isPermaLink="true">${esc(url)}</guid>`,
        `      <pubDate>${date}</pubDate>`,
        n.excerpt ? `      <description>${esc(n.excerpt)}</description>` : null,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`Hírek – ${name}`)}</title>
    <link>${esc(absoluteUrl('/hirek'))}</link>
    <description>${esc(settings.tagline || `Hírek és beszámolók – ${name}`)}</description>
    <language>hu</language>
    <atom:link href="${esc(absoluteUrl(RSS_PATH))}" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  })
}
