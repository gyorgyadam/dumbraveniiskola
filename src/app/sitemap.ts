import type { MetadataRoute } from 'next'

import { payloadClient } from '@/lib/payload'
import { absoluteUrl } from '@/lib/seo'

/**
 * /sitemap.xml – a kezdőlap, a megjelent oldalak és hírek listája a keresőknek.
 * Minden kérésnél frissen áll elő, így egy új hír azonnal benne van.
 */
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await payloadClient()
  const published = { _status: { equals: 'published' } } as const
  const [pages, news, home] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: published,
      limit: 1000,
      depth: 0,
      pagination: false,
      select: { slug: true, updatedAt: true },
    }),
    payload.find({
      collection: 'news',
      where: published,
      sort: '-publishedAt',
      limit: 5000,
      depth: 0,
      pagination: false,
      select: { slug: true, updatedAt: true },
    }),
    payload.findGlobal({ slug: 'home', depth: 0 }),
  ])

  const latestNews = news.docs[0]?.updatedAt
  return [
    { url: absoluteUrl('/'), lastModified: home.updatedAt || undefined, priority: 1 },
    { url: absoluteUrl('/hirek'), lastModified: latestNews, priority: 0.8 },
    ...pages.docs
      .filter((p) => p.slug)
      .map((p) => ({ url: absoluteUrl(`/${p.slug}`), lastModified: p.updatedAt, priority: 0.7 })),
    ...news.docs
      .filter((n) => n.slug)
      .map((n) => ({
        url: absoluteUrl(`/hirek/${n.slug}`),
        lastModified: n.updatedAt,
        priority: 0.5,
      })),
  ]
}
