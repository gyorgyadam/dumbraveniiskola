/**
 * Facebook-bejegyzések egyszeri behozása PISZKOZAT hírként.
 *
 *   FB_EXPORT_DIR=/út/a/kicsomagolt/exporthoz pnpm import:facebook
 *
 * Beállítások (környezeti változók):
 *   FB_EXPORT_DIR   kötelező – a kicsomagolt Facebook-export (JSON formátum) mappája
 *   FB_SINCE        csak ettől a naptól (pl. 2022-09-01)
 *   FB_UNTIL        csak eddig a napig
 *   FB_MIN_CHARS    ennél rövidebb, kép nélküli posztok kimaradnak (alap: 40)
 *   FB_LIMIT        legfeljebb ennyi poszt (próbafuttatáshoz)
 *   FB_DRY_RUN=1    semmit nem ír, csak kiírja, mit hozna be
 *
 * Mit csinál:
 *   - minden posztból egy PISZKOZAT hír lesz, az eredeti dátummal (publishedAt);
 *   - a képek a Médiatárba kerülnek, „Nyilvánosan megjelenhet” = NEM jelöléssel,
 *     tehát publikálás előtt egyenként jóvá kell hagyni őket;
 *   - az első kép a borítókép, a többi a galéria;
 *   - ismételt futtatáskor a már behozott posztokat (importId) kihagyja.
 *
 * Semmit nem publikál és nem töröl.
 */
import { getPayload } from 'payload'

import config from '@payload-config'

import { excerptFrom, type FbPost, parsePosts, titleFrom } from '../import/facebook'
import { slugify } from '../fields/slug'
import { toLexical } from '../seed/lexical'

const env = (k: string) => process.env[k]?.trim() || undefined

const exportDir = env('FB_EXPORT_DIR')
const since = env('FB_SINCE') ? new Date(`${env('FB_SINCE')}T00:00:00Z`) : null
const until = env('FB_UNTIL') ? new Date(`${env('FB_UNTIL')}T23:59:59Z`) : null
const minChars = Number(env('FB_MIN_CHARS') ?? 40)
const limit = env('FB_LIMIT') ? Number(env('FB_LIMIT')) : Infinity
const dryRun = env('FB_DRY_RUN') === '1'

const keep = (p: FbPost) => {
  if (since && p.date < since) return false
  if (until && p.date > until) return false
  if (p.images.length === 0 && p.text.length < minChars) return false
  return true
}

const run = async () => {
  if (!exportDir) {
    console.error('Add meg az export mappáját: FB_EXPORT_DIR=/út/az/exporthoz pnpm import:facebook')
    process.exit(1)
  }

  const all = parsePosts(exportDir)
  const posts = all.filter(keep).slice(0, limit)
  console.log(`${all.length} poszt az exportban, ebből ${posts.length} jön be${dryRun ? ' (próbafuttatás)' : ''}.`)

  if (dryRun) {
    for (const p of posts) {
      console.log(`- ${p.date.toISOString().slice(0, 10)}  ${titleFrom(p.text, p.date)}  [${p.images.length} kép]`)
    }
    return
  }

  const payload = await getPayload({ config })
  let created = 0
  let skipped = 0
  let imagesCreated = 0

  for (const p of posts) {
    const existing = await payload.count({ collection: 'news', where: { importId: { equals: p.importId } } })
    if (existing.totalDocs > 0) {
      skipped++
      continue
    }

    const title = titleFrom(p.text, p.date)
    const day = p.date.toISOString().slice(0, 10)

    const mediaIds: number[] = []
    for (const [i, img] of p.images.entries()) {
      try {
        const m = await payload.create({
          collection: 'media',
          data: {
            alt: img.description?.slice(0, 160) || `${title} – ${i + 1}. kép`,
            caption: img.description,
            consent: false,
          },
          filePath: img.file,
        })
        mediaIds.push(m.id)
        imagesCreated++
      } catch (err) {
        payload.logger.warn(`Kép kihagyva (${img.file}): ${(err as Error).message}`)
      }
    }

    const body = [p.text, ...p.links].filter(Boolean).join('\n')
    let slug = slugify(`${title}-${day}`).slice(0, 90)
    const clash = await payload.count({ collection: 'news', where: { slug: { equals: slug } } })
    if (clash.totalDocs > 0) slug = `${slug}-${p.importId.slice(-4)}`

    await payload.create({
      collection: 'news',
      draft: true,
      data: {
        title,
        slug,
        excerpt: excerptFrom(p.text),
        content: body ? toLexical(body) : undefined,
        publishedAt: p.date.toISOString(),
        coverImage: mediaIds[0],
        gallery: mediaIds.slice(1),
        importId: p.importId,
        _status: 'draft',
      },
    })
    created++
    payload.logger.info(`+ ${day} ${title} (${mediaIds.length} kép)`)
  }

  payload.logger.info(
    `Kész: ${created} új piszkozat, ${imagesCreated} kép (mind jóváhagyásra vár), ${skipped} már korábban behozva.`,
  )
}

await run()
process.exit(0)
