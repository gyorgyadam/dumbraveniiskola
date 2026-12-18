'use client'

import { useState } from 'react'

import type { Embed } from '@/lib/video'

type Props = { embed: Embed; title: string; poster?: string | null }

/**
 * Kattintásra betöltődő videó: amíg a látogató nem kattint, a YouTube, a Vimeo
 * vagy a Facebook felé semmilyen kérés nem megy.
 */
export const VideoEmbed = ({ embed, title, poster }: Props) => {
  const [active, setActive] = useState(false)
  const shapeClass = embed.shape === 'post' ? ' video--post' : ''

  if (active) {
    return (
      <div className={`video${shapeClass}`}>
        <iframe
          src={embed.src}
          title={title}
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      className={`video video--facade${shapeClass}`}
      onClick={() => setActive(true)}
    >
      {poster ? <img src={poster} alt="" /> : null}
      <span className="video__play" aria-hidden="true">
        ▶
      </span>
      <span className="video__label">
        {title}
        <small>Lejátszás – a videó a {embed.provider} oldaláról töltődik be</small>
      </span>
    </button>
  )
}
