import fs from 'fs/promises'
import path from 'path'
import sharp from 'sharp'

import { asMedia } from '@/lib/media'
import { payloadClient } from '@/lib/payload'
import { OG_HEIGHT, OG_WIDTH } from '@/lib/seo'

/**
 * Megosztási kép (Facebook, Messenger, WhatsApp stb.): a Médiatár egy képe 1200×630-as
 * JPEG-ként, a fókuszpont körül kivágva. Így nem kell új képméretet és adatbázis-migrációt
 * felvenni, és a már feltöltött képekhez is azonnal működik.
 *
 *   /og/123.jpg  →  a 123-as azonosítójú kép
 *
 * Csak a „Nyilvánosan megjelenhet” jelölésű képet adja ki; minden más 404.
 */
export const dynamic = 'force-dynamic'

const notFound = () => new Response('Nem található', { status: 404 })

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const match = /^(\d+)\.jpg$/.exec((await params).file)
  if (!match) return notFound()

  const payload = await payloadClient()
  const doc = await payload
    .findByID({ collection: 'media', id: Number(match[1]), depth: 0 })
    .catch(() => null)
  const media = asMedia(doc)
  if (!media?.filename) return notFound()

  const dir = path.resolve(process.cwd(), process.env.MEDIA_DIR || 'data/media')
  const input = await fs.readFile(path.join(dir, path.basename(media.filename))).catch(() => null)
  if (!input) return notFound()

  // Előbb a tájolás (EXIF) szerint elforgatjuk, hogy a kivágás a látott képre vonatkozzon.
  const { data: oriented, info } = await sharp(input).rotate().toBuffer({ resolveWithObject: true })
  const w = info.width
  const h = info.height
  if (!w || !h) return notFound()

  // Kivágás a fókuszpont körül, a 1200:630 arányban.
  const ratio = OG_WIDTH / OG_HEIGHT
  const fx = (media.focalX ?? 50) / 100
  const fy = (media.focalY ?? 50) / 100
  let cw = w
  let ch = h
  if (w / h > ratio) cw = Math.round(h * ratio)
  else ch = Math.round(w / ratio)
  const left = Math.min(Math.max(Math.round(fx * w - cw / 2), 0), w - cw)
  const top = Math.min(Math.max(Math.round(fy * h - ch / 2), 0), h - ch)

  const out = await sharp(oriented)
    .extract({ left, top, width: cw, height: ch })
    .resize(OG_WIDTH, OG_HEIGHT)
    .flatten({ background: '#f6f2ea' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer()

  return new Response(new Uint8Array(out), {
    headers: {
      'Content-Type': 'image/jpeg',
      // Az URL a kép módosítási idejét is tartalmazza (?v=…), így sokáig tárolható.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
