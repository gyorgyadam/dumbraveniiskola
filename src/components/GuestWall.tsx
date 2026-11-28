import Link from 'next/link'

import type { Guest } from '@/payload-types'
import { mediaUrl } from '@/lib/media'

const initials = (name: string) =>
  (name.match(/\p{L}+/gu) || [])
    .filter((w) => w[0] === w[0].toUpperCase())
    .map((w) => w[0])
    .slice(0, 2)
    .join('')

export const GuestWall = ({ guests }: { guests: Guest[] }) => {
  if (!guests.length) return <p className="empty">Még nincs vendég rögzítve.</p>
  return (
    <div className="guests">
      {guests.map((g) => {
        const photo = mediaUrl(g.photo, 'thumbnail')
        const news = g.news && typeof g.news === 'object' ? g.news : null
        return (
          <div className="guest" key={g.id}>
            {photo ? (
              <img className="guest__avatar" src={photo} alt="" />
            ) : (
              <div className="guest__avatar" aria-hidden="true">
                {initials(g.name)}
              </div>
            )}
            <div>
              <b>{news?.slug ? <Link href={`/hirek/${news.slug}`}>{g.name}</Link> : g.name}</b>
              {g.field ? <span>{g.field}</span> : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}
