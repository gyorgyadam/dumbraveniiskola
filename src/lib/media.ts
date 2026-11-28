import type { Media } from '@/payload-types'

type Size = 'thumbnail' | 'card' | 'hero'

export const asMedia = (value: unknown): Media | null =>
  value && typeof value === 'object' && 'url' in (value as object) ? (value as Media) : null

/** A kért méretű változat URL-je, ha nincs, az eredetié. */
export const mediaUrl = (value: unknown, size?: Size): string | null => {
  const m = asMedia(value)
  if (!m) return null
  const sized = size ? m.sizes?.[size]?.url : null
  return sized || m.url || null
}

export const focal = (value: unknown): string => {
  const m = asMedia(value)
  if (!m || m.focalX == null || m.focalY == null) return 'center'
  return `${m.focalX}% ${m.focalY}%`
}
