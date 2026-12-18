import { mediaUrl } from '@/lib/media'
import { embedFor } from '@/lib/video'

import { VideoEmbed } from './VideoEmbed'

/** A Videó blokk mezői (oldal-blokkban és a hír szövegébe ágyazva is ugyanez). */
export type VideoFields = {
  source?: 'link' | 'upload' | null
  url?: string | null
  file?: unknown
  title?: string | null
  caption?: string | null
  poster?: unknown
}

type UploadedVideo = { url?: string | null; mimeType?: string | null; consent?: boolean | null }

/** Csak a nyilvánosan megjeleníthető (consent = true) feltöltött videó. */
const asVideo = (value: unknown): UploadedVideo | null => {
  if (!value || typeof value !== 'object') return null
  const v = value as UploadedVideo
  return v.consent === true && v.url ? v : null
}

export const VideoView = ({ fields }: { fields: VideoFields }) => {
  const title = fields.title || 'Videó'
  const poster = mediaUrl(fields.poster, 'card')
  let player: React.ReactNode = null

  if (fields.source === 'upload') {
    const video = asVideo(fields.file)
    if (!video) return null
    player = (
      <div className="video video--native">
        <video controls playsInline preload="metadata" poster={poster ?? undefined} title={title}>
          <source src={video.url!} type={video.mimeType || 'video/mp4'} />
        </video>
      </div>
    )
  } else {
    const embed = embedFor(fields.url)
    if (!embed) return null
    player = <VideoEmbed embed={embed} title={title} poster={poster} />
  }

  return (
    <figure className="figure">
      {player}
      {fields.caption ? <figcaption>{fields.caption}</figcaption> : null}
    </figure>
  )
}
