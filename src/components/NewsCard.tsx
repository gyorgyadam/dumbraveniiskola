import Link from 'next/link'

import type { News, Tag } from '@/payload-types'
import { formatDate } from '@/lib/format'
import { focal, mediaUrl } from '@/lib/media'

export const NewsCard = ({ item }: { item: News }) => {
  const img = mediaUrl(item.coverImage, 'card')
  const firstTag = (item.tags || []).find((t): t is Tag => typeof t === 'object')
  return (
    <article className="card">
      {img ? (
        <img
          className="card__img"
          src={img}
          alt=""
          loading="lazy"
          style={{ objectPosition: focal(item.coverImage) }}
        />
      ) : (
        <div className="card__ph" />
      )}
      <div className="card__body">
        <span className="tag">
          {[firstTag?.name, formatDate(item.publishedAt)].filter(Boolean).join(' · ')}
        </span>
        <h3>
          <Link href={`/hirek/${item.slug}`}>{item.title}</Link>
        </h3>
        {item.excerpt ? <p>{item.excerpt}</p> : null}
      </div>
    </article>
  )
}
