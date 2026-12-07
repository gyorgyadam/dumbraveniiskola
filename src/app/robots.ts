import type { MetadataRoute } from 'next'

import { absoluteUrl } from '@/lib/seo'

/** /robots.txt – az admin és az API kimarad, a jóváhagyott képek (és a megosztási képek) maradnak. */
export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/media/file/', '/og/'],
      disallow: ['/admin', '/api/', '/next/'],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
