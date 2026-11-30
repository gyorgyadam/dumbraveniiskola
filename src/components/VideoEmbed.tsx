'use client'

import { useState } from 'react'

type Props = { src: string; title: string; poster?: string | null }

/**
 * Kattintásra betöltődő videó: amíg a látogató nem kattint, a YouTube/Vimeo
 * felé semmilyen kérés nem megy.
 */
export const VideoEmbed = ({ src, title, poster }: Props) => {
  const [active, setActive] = useState(false)
  const provider = src.includes('vimeo') ? 'Vimeo' : 'YouTube'

  if (active) {
    return (
      <div className="video">
        <iframe
          src={src}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    )
  }

  return (
    <button type="button" className="video video--facade" onClick={() => setActive(true)}>
      {poster ? <img src={poster} alt="" /> : null}
      <span className="video__play" aria-hidden="true">
        ▶
      </span>
      <span className="video__label">
        {title}
        <small>Lejátszás – a videó a {provider} oldaláról töltődik be</small>
      </span>
    </button>
  )
}
