/**
 * A Facebook „Adataid letöltése” (Download Your Information) JSON-exportjának
 * beolvasása. Tiszta függvények, adatbázis nélkül – a szkript (src/scripts/import-facebook.ts)
 * ezekből dolgozik.
 *
 * Exportáláskor a FORMÁTUM legyen JSON (nem HTML), a médiaminőség „Magas”.
 */
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

import { slugify } from '../fields/slug'

/** Egy bejegyzés, ahogy a weboldal számára szükséges. */
export type FbPost = {
  /** Stabil azonosító: ugyanarra a posztra minden futáskor ugyanaz. */
  importId: string
  date: Date
  text: string
  /** Képfájlok abszolút útvonala, a posztban szereplő sorrendben. */
  images: { file: string; description?: string }[]
  /** A posztban hivatkozott külső linkek. */
  links: string[]
  /** Az export melyik fájljából jött (hibakereséshez). */
  source: string
}

type RawMedia = { uri?: string; description?: string; title?: string }
type RawAttachmentData = { media?: RawMedia; external_context?: { url?: string } }
type RawPost = {
  timestamp?: number
  title?: string
  data?: { post?: string }[]
  attachments?: { data?: RawAttachmentData[] }[]
}

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])

/**
 * A Facebook az ékezetes betűket hibásan kódolja: az UTF-8 bájtokat egyenként
 * \u00XX karakterként írja ki (pl. „Ã¡” az „á” helyett). Ez visszaalakítja.
 * Ha a szöveg már helyes (van benne 255 feletti karakter), változatlanul hagyja.
 */
export const fixEncoding = (value: string): string => {
  if (!value) return value
  for (let i = 0; i < value.length; i++) {
    if (value.charCodeAt(i) > 0xff) return value
  }
  const decoded = Buffer.from(value, 'latin1').toString('utf8')
  return decoded.includes('�') ? value : decoded
}

const walk = (dir: string): string[] => {
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else out.push(full)
  }
  return out
}

/**
 * A bejegyzéseket tartalmazó JSON-fájlok. Az export szerkezete évről évre változik
 * (posts/your_posts_1.json, your_facebook_activity/posts/your_posts__check_ins__photos_and_videos_1.json,
 * oldalaknál posts/profile_posts_1.json stb.), ezért a „posts” mappán belüli, nem album-JSON-okat
 * vesszük, amelyek tömböt tartalmaznak.
 */
export const findPostFiles = (exportDir: string): string[] =>
  walk(exportDir).filter((f) => {
    if (!f.endsWith('.json')) return false
    const parts = f.split(path.sep)
    const i = parts.lastIndexOf('posts')
    if (i === -1) return false
    if (parts.slice(i + 1).includes('album')) return false
    return /post/i.test(path.basename(f))
  })

/** A media.uri az export gyökeréhez képest relatív; néha egy szinttel feljebbről indul. */
const resolveMedia = (exportDir: string, uri: string): string | null => {
  const candidates = [path.join(exportDir, uri), path.join(path.dirname(exportDir), uri)]
  return candidates.find((c) => fs.existsSync(c)) ?? null
}

const hash = (s: string) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10)

export const parsePosts = (exportDir: string, files = findPostFiles(exportDir)): FbPost[] => {
  const posts: FbPost[] = []
  const seen = new Set<string>()

  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8')) as unknown
    const list: RawPost[] = Array.isArray(raw) ? raw : []
    for (const p of list) {
      if (!p?.timestamp) continue
      const text = fixEncoding(
        (p.data ?? [])
          .map((d) => d.post)
          .filter((t): t is string => typeof t === 'string')
          .join('\n\n'),
      ).trim()

      const images: FbPost['images'] = []
      const links: string[] = []
      for (const att of p.attachments ?? []) {
        for (const d of att.data ?? []) {
          const uri = d.media?.uri
          if (uri && IMAGE_EXT.has(path.extname(uri).toLowerCase())) {
            const resolved = resolveMedia(exportDir, uri)
            if (resolved) {
              const description = d.media?.description ? fixEncoding(d.media.description).trim() : undefined
              images.push({ file: resolved, description: description || undefined })
            }
          }
          const url = d.external_context?.url
          if (url) links.push(url)
        }
      }

      const importId = `fb:${p.timestamp}:${hash(text + images.map((i) => path.basename(i.file)).join('|'))}`
      if (seen.has(importId)) continue
      seen.add(importId)

      posts.push({
        importId,
        date: new Date(p.timestamp * 1000),
        text,
        images,
        links,
        source: path.relative(exportDir, file),
      })
    }
  }

  return posts.sort((a, b) => a.date.getTime() - b.date.getTime())
}

/** Cím a szöveg első mondatából / sorából, legfeljebb ~80 karakter, szóhatáron vágva. */
export const titleFrom = (text: string, date: Date): string => {
  const first = text.split(/\n/)[0]?.split(/(?<=[.!?])\s/)[0]?.trim() ?? ''
  const clean = first.replace(/#\S+/g, '').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim()
  if (clean.length >= 8) {
    if (clean.length <= 80) return clean.replace(/[.:,;]+$/, '')
    const cut = clean.slice(0, 80)
    return `${cut.slice(0, cut.lastIndexOf(' ') > 40 ? cut.lastIndexOf(' ') : 80).trim()}…`
  }
  const d = date.toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' })
  return `Bejegyzés – ${d}`
}

/** Rövid összefoglaló a hírlistához (~200 karakter). */
export const excerptFrom = (text: string): string | undefined => {
  const flat = text.replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim()
  if (!flat) return undefined
  if (flat.length <= 200) return flat
  const cut = flat.slice(0, 200)
  return `${cut.slice(0, cut.lastIndexOf(' ')).trim()}…`
}

/**
 * Rövid URL-részlet: a cím első legfeljebb 6 szava (max. ~50 karakter) + a nap.
 * Pl. „tegnap-pokolpatakon-es-klezsen-tartottunk-robotika-2026-11-28”.
 */
export const slugFrom = (title: string, day: string): string => {
  const words = slugify(title).split('-').filter(Boolean)
  const kept: string[] = []
  for (const w of words) {
    if (kept.length >= 6 || [...kept, w].join('-').length > 50) break
    kept.push(w)
  }
  return [...kept, day].join('-')
}

/** Rövid szöveg legfeljebb `max` karakterig, szóhatáron vágva, „…”-tal. */
export const clip = (text: string, max: number): string => {
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return `${(space > max * 0.5 ? cut.slice(0, space) : cut).replace(/[\s.,;:!?–-]+$/u, '')}…`
}

/** A kép alternatív szövege: a Facebook-képleírás eleje (max. 125 karakter, szóhatáron), vagy a cím. */
export const altFrom = (description: string | undefined, title: string, index: number): string =>
  description?.trim() ? clip(description, 125) : `${clip(title, 100)} – ${index + 1}. kép`
