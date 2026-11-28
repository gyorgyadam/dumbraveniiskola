import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RichText } from '@/components/RichText'
import type { Tag } from '@/payload-types'
import { formatDate } from '@/lib/format'
import { focal, mediaUrl } from '@/lib/media'
import { isPreview, payloadClient } from '@/lib/payload'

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
  const image = mediaUrl(item.meta?.image || item.coverImage, 'card')
  return {
    title: item.meta?.title || item.title,
    description: item.meta?.description || item.excerpt || undefined,
    openGraph: image ? { images: [image] } : undefined,
  }
}

export default async function NewsItem({ params }: Props) {
  const item = await getNews((await params).slug)
  if (!item) notFound()
  const cover = mediaUrl(item.coverImage, 'hero')
  const tags = (item.tags || []).filter((t): t is Tag => typeof t === 'object')
  return (
    <article>
      <section className="page-head">
        <div className="narrow page-head__inner" style={{ paddingBottom: cover ? 72 : undefined }}>
          <div className="article-meta">
            <span>{formatDate(item.publishedAt)}</span>
            {tags.map((t) => (
              <span key={t.id}>{t.name}</span>
            ))}
          </div>
          <h1>{item.title}</h1>
          {item.excerpt ? <p>{item.excerpt}</p> : null}
        </div>
      </section>
      {cover ? (
        <div className="narrow article-cover">
          <img src={cover} alt={typeof item.coverImage === 'object' ? item.coverImage?.alt || '' : ''} style={{ objectPosition: focal(item.coverImage) }} />
        </div>
      ) : null}
      <div className="narrow band">
        <RichText data={item.content} />
        {item.gallery?.length ? (
          <div className="gallery" style={{ marginTop: 32 }}>
            {item.gallery.map((img, i) => {
              const src = mediaUrl(img, 'card')
              if (!src) return null
              return <img key={i} src={src} alt={typeof img === 'object' ? img?.alt || '' : ''} loading="lazy" />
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
