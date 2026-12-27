import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RichText } from '@/components/RichText'
import type { Tag } from '@/payload-types'
import { formatDate } from '@/lib/format'
import { asMedia, focal, mediaUrl } from '@/lib/media'
import { isPreview, payloadClient } from '@/lib/payload'
import { getGlobals } from '@/lib/queries'
import { excerptRepeatsContent, shortCaption } from '@/lib/richtext'
import {
  absoluteUrl,
  DEFAULT_SITE_NAME,
  jsonLd,
  ogImage,
  pageMetadata,
  siteUrl,
  stripSiteSuffix,
} from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

const getNews = async (slug: string) => {
  const payload = await payloadClient()
  const draft = await isPreview()
  const res = await payload.find({
    collection: 'news',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: draft,
  })
  return res.docs[0] || null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getNews((await params).slug)
  if (!item) return {}
  const { home, settings } = await getGlobals()
  return pageMetadata({
    title: stripSiteSuffix(item.meta?.title, settings.siteName || undefined) || item.title,
    description: item.meta?.description || item.excerpt,
    path: `/hirek/${item.slug}`,
    images: [item.meta?.image, item.coverImage, ...(item.gallery || [])],
    fallbackImage: home.hero?.image,
    siteName: settings.siteName,
    article: {
      publishedTime: item.publishedAt,
      modifiedTime: item.updatedAt,
      tags: (item.tags || []).flatMap((t) => (typeof t === 'object' && t?.name ? [t.name] : [])),
    },
  })
}

export default async function NewsItem({ params }: Props) {
  const item = await getNews((await params).slug)
  if (!item) notFound()
  const cover = mediaUrl(item.coverImage, 'hero')
  const coverCaption = shortCaption(asMedia(item.coverImage)?.caption, item.content)
  const tags = (item.tags || []).filter((t): t is Tag => typeof t === 'object')
  const { settings } = await getGlobals()
  const showExcerpt = Boolean(item.excerpt) && !excerptRepeatsContent(item.excerpt, item.content)
  const image = ogImage(item.coverImage) || (item.gallery || []).map(ogImage).find(Boolean)
  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: item.title.slice(0, 110),
    description: item.excerpt || undefined,
    datePublished: item.publishedAt || undefined,
    dateModified: item.updatedAt,
    mainEntityOfPage: absoluteUrl(`/hirek/${item.slug}`),
    image: image ? [image.url] : undefined,
    author: {
      '@type': 'Organization',
      name: settings.siteName || DEFAULT_SITE_NAME,
      url: siteUrl(),
    },
    publisher: {
      '@type': 'Organization',
      name: settings.siteName || DEFAULT_SITE_NAME,
      logo: { '@type': 'ImageObject', url: absoluteUrl('/apple-icon.png') },
    },
  }
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(articleLd)} />
      <section className="page-head">
        <div className="narrow page-head__inner" style={{ paddingBottom: cover ? 72 : undefined }}>
          <div className="article-meta">
            <span>{formatDate(item.publishedAt)}</span>
            {tags.map((t) => (
              <span key={t.id}>{t.name}</span>
            ))}
          </div>
          <h1>{item.title}</h1>
          {showExcerpt ? <p>{item.excerpt}</p> : null}
        </div>
      </section>
      {cover ? (
        <figure className="narrow article-cover">
          <img
            src={cover}
            alt={typeof item.coverImage === 'object' ? item.coverImage?.alt || '' : ''}
            style={{ objectPosition: focal(item.coverImage) }}
          />
          {coverCaption ? <figcaption>{coverCaption}</figcaption> : null}
        </figure>
      ) : null}
      <div className="narrow band">
        <RichText data={item.content} />
        {item.gallery?.length ? (
          <div className="gallery" style={{ marginTop: 32 }}>
            {item.gallery.map((img, i) => {
              const src = mediaUrl(img, 'card')
              if (!src) return null
              return (
                <img
                  key={i}
                  src={src}
                  alt={typeof img === 'object' ? img?.alt || '' : ''}
                  loading="lazy"
                />
              )
            })}
          </div>
        ) : null}
        {tags.length ? (
          <div className="tags" style={{ marginTop: 32 }}>
            {tags.map((t) => (
              <Link key={t.id} href={`/hirek?cimke=${t.slug}`}>
                {t.name}
              </Link>
            ))}
          </div>
        ) : null}
        <p style={{ marginTop: 32 }}>
          <Link href="/hirek">← Vissza a hírekhez</Link>
        </p>
      </div>
    </article>
  )
}
