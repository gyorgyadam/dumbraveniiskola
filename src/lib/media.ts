import type { Media } from '@/payload-types'

type Size = 'thumbnail' | 'card' | 'hero'

/**
 * Csak a nyilvánosan megjeleníthető (consent = true) képet adja vissza.
 * A frontend a Local API-n keresztül kér le, ami megkerüli a hozzáférési szabályokat,
 * ezért itt, egy helyen szűrünk: minden képmegjelenítés ezen megy át.
 */
export const asMedia = (value: unknown): Media | null => {
  if (!value || typeof value !== 'object' || !('url' in (value as object))) return null
  const m = value as Media
  return m.consent === true ? m : null
}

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
