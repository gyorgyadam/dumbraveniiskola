import type { Metadata } from 'next'

import { asMedia } from './media'

/** A weboldal nyilvános címe, perjel nélkül (pl. https://dumbravenimagyarhaz.org). */
export const siteUrl = (): string =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')

export const absoluteUrl = (path: string): string =>
  /^https?:\/\//.test(path) ? path : `${siteUrl()}${path.startsWith('/') ? '' : '/'}${path}`

export const DEFAULT_SITE_NAME = 'Dumbravéni Magyar Ház'

/** A megosztási kép (1200×630 JPEG) mérete; az /og/<id>.jpg útvonal állítja elő. */
export const OG_WIDTH = 1200
export const OG_HEIGHT = 630

/** A hírek RSS-csatornája; minden oldal fejlécében hivatkozunk rá. */
export const RSS_PATH = '/hirek/feed.xml'
const RSS_ALTERNATE = [{ url: RSS_PATH, title: 'Hírek – Dumbravéni Magyar Ház' }]

/** A Google kb. 60 karakter után levágja a címet; e fölött elhagyjuk az oldalnév-végződést. */
export const TITLE_SUFFIX_LIMIT = 60

/**
 * Megosztási kép a Médiatár egy elemből. Csak a „Nyilvánosan megjelenhet” jelölésű kép
 * jöhet szóba (asMedia szűr). A verzió a módosítás idejéből jön, hogy a Facebook
 * egy kicserélt fókuszpont vagy kép után ne a régit mutassa.
 */
export const ogImage = (value: unknown) => {
  const m = asMedia(value)
  if (!m) return null
  const v = m.updatedAt ? new Date(m.updatedAt).getTime() : 0
  return {
    url: absoluteUrl(`/og/${m.id}.jpg${v ? `?v=${v}` : ''}`),
    width: OG_WIDTH,
    height: OG_HEIGHT,
    alt: m.alt || undefined,
    type: 'image/jpeg',
  }
}

type PageMetaInput = {
  /** A böngészőfül címe. Ha `absolute`, nem kap „– Dumbravéni Magyar Ház” végződést. */
  title: string
  absoluteTitle?: boolean
  description?: string | null
  /** Az oldal útvonala, pl. /hirek/valami – ebből lesz a kanonikus URL és az og:url. */
  path: string
  /** Az első használható (jóváhagyott) képet veszi a listából. */
  images?: unknown[]
  /** Ha egyik kép sem használható: alapértelmezett megosztási kép (a kezdőlap nyitóképe). */
  fallbackImage?: unknown
  siteName?: string | null
  article?: { publishedTime?: string | null; modifiedTime?: string | null; tags?: string[] }
}

/** Egységes metaadat: cím, leírás, kanonikus URL, Open Graph és Twitter-kártya. */
export const pageMetadata = (input: PageMetaInput): Metadata => {
  const siteName = input.siteName || DEFAULT_SITE_NAME
  const image =
    (input.images || []).map(ogImage).find(Boolean) || ogImage(input.fallbackImage) || null
  const description = input.description?.trim() || undefined
  const url = absoluteUrl(input.path)
  const ogTitle = input.title
  // Hosszú címnél az oldalnév-végződés úgyis lemaradna a találati listából: elhagyjuk.
  const absolute =
    input.absoluteTitle || input.title.length + siteName.length + 3 > TITLE_SUFFIX_LIMIT
  return {
    title: absolute ? { absolute: input.title } : input.title,
    description,
    alternates: { canonical: url, types: { 'application/rss+xml': RSS_ALTERNATE } },
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName,
      locale: 'hu_HU',
      images: image ? [image] : undefined,
      ...(input.article
        ? {
            type: 'article' as const,
            publishedTime: input.article.publishedTime || undefined,
            modifiedTime: input.article.modifiedTime || undefined,
            tags: input.article.tags?.length ? input.article.tags : undefined,
          }
        : { type: 'website' as const }),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: ogTitle,
      description,
      images: image ? [image.url] : undefined,
    },
  }
}

/**
 * A SEO-fülön megadott cím. A Payload SEO-bővítmény „Generálás” gombja a végződést
 * („– Dumbravéni Magyar Ház”) is beleírja, ezért azt levágjuk, nehogy kétszer szerepeljen.
 */
export const stripSiteSuffix = (title: string | null | undefined, siteName = DEFAULT_SITE_NAME) => {
  if (!title) return null
  const t = title.trim()
  for (const sep of [' – ', ' - ', ' | ']) {
    const suffix = `${sep}${siteName}`
    if (t.endsWith(suffix)) return t.slice(0, -suffix.length).trim() || null
  }
  return t
}

/** JSON-LD beágyazáshoz: a `<` jelet kódoljuk, hogy a szöveg ne zárhassa le a script-taget. */
export const jsonLd = (data: unknown) => ({
  __html: JSON.stringify(data).replace(/</g, '\\u003c'),
})
